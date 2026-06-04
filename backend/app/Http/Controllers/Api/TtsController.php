<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class TtsController extends Controller
{
    // Suara yang tersedia
    private const VOICES = [
        'gadis' => 'id-ID-GadisNeural',  // wanita (default)
        'ardi'  => 'id-ID-ArdiNeural',   // pria
    ];

    public function speak(Request $request)
    {
        $text  = trim($request->query('text', ''));
        $voice = $request->query('voice', 'gadis');
        $rate  = $request->query('rate', '-10%'); // sedikit lebih pelan

        if (empty($text)) {
            return response('', 400);
        }

        $text     = mb_substr($text, 0, 500);
        $apiKey   = config('services.azure_tts.key');
        $region   = config('services.azure_tts.region');
        $voiceName = self::VOICES[$voice] ?? self::VOICES['gadis'];

        // Cache audio per teks+suara selama 24 jam agar hemat kuota
        $cacheKey = 'tts_' . md5($text . $voice . $rate);
        if (Cache::has($cacheKey)) {
            return response(Cache::get($cacheKey), 200, [
                'Content-Type'  => 'audio/mpeg',
                'Cache-Control' => 'public, max-age=86400',
                'X-Cache'       => 'HIT',
            ]);
        }

        // Bangun SSML — format XML untuk Azure TTS
        $ssml = <<<XML
        <speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='id-ID'>
          <voice name='{$voiceName}'>
            <prosody rate='{$rate}' pitch='0%'>
              {$this->escapeXml($text)}
            </prosody>
          </voice>
        </speak>
        XML;

        $endpoint = "https://{$region}.tts.speech.microsoft.com/cognitiveservices/v1";

        $response = Http::withHeaders([
            'Ocp-Apim-Subscription-Key' => $apiKey,
            'Content-Type'              => 'application/ssml+xml',
            'X-Microsoft-OutputFormat'  => 'audio-24khz-96kbitrate-mono-mp3',
        ])->timeout(10)->withBody($ssml, 'application/ssml+xml')->post($endpoint);

        if (!$response->successful()) {
            // Fallback ke Google Translate TTS jika Azure gagal
            return $this->fallbackGoogle($text);
        }

        $audio = $response->body();
        Cache::put($cacheKey, $audio, now()->addHours(24));

        return response($audio, 200, [
            'Content-Type'  => 'audio/mpeg',
            'Cache-Control' => 'public, max-age=86400',
            'X-Cache'       => 'MISS',
        ]);
    }

    private function escapeXml(string $text): string
    {
        return htmlspecialchars($text, ENT_XML1 | ENT_QUOTES, 'UTF-8');
    }

    private function fallbackGoogle(string $text)
    {
        $url = 'https://translate.google.com/translate_tts?' . http_build_query([
            'ie'      => 'UTF-8',
            'q'       => mb_substr($text, 0, 200),
            'tl'      => 'id',
            'client'  => 'tw-ob',
        ]);

        $response = Http::withHeaders([
            'User-Agent' => 'Mozilla/5.0',
            'Referer'    => 'https://translate.google.com/',
        ])->timeout(8)->get($url);

        if (!$response->successful()) {
            return response('TTS tidak tersedia.', 502);
        }

        return response($response->body(), 200, [
            'Content-Type'  => 'audio/mpeg',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }
}
