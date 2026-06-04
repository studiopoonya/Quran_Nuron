import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Play, Pause, Loader2, RotateCcw } from 'lucide-react';
import { cn } from '@/utils/cn';

const TOTAL = 10;

async function buildQuestions() {
  const listRes  = await fetch('https://equran.id/api/v2/surat');
  const allSurahs = (await listRes.json()).data || [];

  const shuffled = [...allSurahs].sort(() => Math.random() - 0.5);
  const questions = [];

  for (const s of shuffled) {
    if (questions.length >= TOTAL) break;

    const detail = await fetch(`https://equran.id/api/v2/surat/${s.nomor}`)
      .then(r => r.json()).then(j => j.data);
    if (!detail?.ayat?.length) continue;

    const withAudio = detail.ayat.filter(a => a.audio?.['05'] || a.audio?.['01']);
    if (!withAudio.length) continue;

    const ayah = withAudio[Math.floor(Math.random() * withAudio.length)];
    const audioUrl = ayah.audio['05'] || ayah.audio['01'];
    const correctKey = `${detail.namaLatin} â€¢ Ayat ${ayah.nomorAyat}`;

    const others = allSurahs.filter(o => o.nomor !== s.nomor);
    const wrongs = [...others].sort(() => Math.random() - 0.5).slice(0, 3).map(o => ({
      key:     `${o.namaLatin} â€¢ Ayat ${Math.floor(Math.random() * Math.min(7, o.jumlahAyat)) + 1}`,
      correct: false,
    }));

    const options = [{ key: correctKey, correct: true }, ...wrongs]
      .sort(() => Math.random() - 0.5);

    questions.push({
      surahName:       detail.namaLatin,
      ayatNumber:      ayah.nomorAyat,
      audioUrl,
      arabicAyah:      ayah.teksArab,
      translationAyah: ayah.teksIndonesia,
      correctKey,
      options,
    });
  }
  return questions.slice(0, TOTAL);
}

export default function GameTebakAyatPage() {
  const navigate = useNavigate();

  const [phase, setPhase]           = useState('loading'); // loading | playing | finished
  const [questions, setQuestions]   = useState([]);
  const [index, setIndex]           = useState(0);
  const [score, setScore]           = useState(0);
  const [selected, setSelected]     = useState(null); // selected option key
  const [isPlaying, setIsPlaying]   = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [error, setError]           = useState('');
  const audioRef = useRef(null);

  const load = useCallback(async () => {
    setPhase('loading'); setError('');
    try {
      const qs = await buildQuestions();
      if (qs.length < 3) throw new Error('Tidak cukup data soal.');
      setQuestions(qs);
      setIndex(0); setScore(0); setSelected(null);
      setPhase('playing');
    } catch (e) {
      setError(e.message || 'Gagal memuat soal.');
      setPhase('loading');
    }
  }, []);

  useEffect(() => { load(); return () => audioRef.current?.pause(); }, [load]);

  const q = questions[index];

  const stopAudio = () => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setIsPlaying(false); setAudioLoading(false);
  };

  const toggleAudio = async () => {
    if (!q) return;
    if (isPlaying) { stopAudio(); return; }
    stopAudio();
    setAudioLoading(true);
    const audio = new Audio(q.audioUrl);
    audioRef.current = audio;
    audio.addEventListener('canplaythrough', () => setAudioLoading(false), { once: true });
    audio.addEventListener('ended', () => { setIsPlaying(false); audioRef.current = null; }, { once: true });
    audio.addEventListener('error', stopAudio, { once: true });
    try { await audio.play(); setIsPlaying(true); } catch { stopAudio(); }
  };

  const pickAnswer = (opt) => {
    if (selected !== null) return;
    stopAudio();
    setSelected(opt.key);
    if (opt.correct) setScore(s => s + 1);
  };

  const next = () => {
    stopAudio(); setSelected(null);
    if (index + 1 >= questions.length) { setPhase('finished'); }
    else setIndex(i => i + 1);
  };

  const restart = () => { setPhase('loading'); load(); };

  // â"€â"€ Finished screen â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  if (phase === 'finished') {
    const pct = Math.round((score / TOTAL) * 100);
    return (
      <div className="min-h-screen bg-[#F4F6FC] flex flex-col">
        <header className="bg-primary-900 px-4 pt-5 pb-6 flex items-center gap-3">
          <button onClick={() => navigate('/game')}
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold">Tebak Ayat</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <p className="text-6xl mb-4">{pct >= 80 ? '🌟' : pct >= 50 ? '😊' : '💪'}</p>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Permainan Selesai!</h2>
          <p className="text-gray-500 text-sm mb-6">Hasil akhirmu</p>
          <div className="bg-primary-900 rounded-3xl px-12 py-8 mb-8 shadow-lg">
            <p className="text-primary-200 text-sm mb-1">Skor Kamu</p>
            <p className="text-white text-5xl font-bold">{score}<span className="text-primary-300 text-2xl">/{TOTAL}</span></p>
            <p className="text-primary-200 text-sm mt-1">{pct}% benar</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/game')}
              className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
              Kembali
            </button>
            <button onClick={restart}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary-900 text-white rounded-xl text-sm font-semibold hover:bg-primary-700">
              <RotateCcw className="w-4 h-4" /> Main Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  // â"€â"€ Loading â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-[#F4F6FC] flex flex-col">
        <header className="bg-primary-900 px-4 pt-5 pb-6 flex items-center gap-3">
          <button onClick={() => navigate('/game')}
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold">Tebak Ayat</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          {error ? (
            <>
              <p className="text-red-600 text-sm">{error}</p>
              <button onClick={load} className="px-5 py-2.5 bg-primary-900 text-white rounded-xl text-sm font-semibold">
                Coba Lagi
              </button>
            </>
          ) : (
            <>
              <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
              <p className="text-gray-500 text-sm">Menyiapkan {TOTAL} soal...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  // â"€â"€ Playing â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  const progress = ((index + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-[#F4F6FC] flex flex-col pb-6">
      {/* Header */}
      <header className="bg-primary-900 px-4 pt-5 pb-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => { stopAudio(); navigate('/game'); }}
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white
                       hover:bg-white/20 active:scale-90 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <p className="text-white font-semibold text-sm">Tebak Ayat</p>
          <div className="bg-white/10 px-3 py-1 rounded-full">
            <p className="text-white text-xs font-bold">Skor: {score}</p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }} />
        </div>
        <p className="text-primary-200 text-xs mt-1.5 text-right">
          Soal {index + 1} / {questions.length}
        </p>
      </header>

      <div className="flex-1 px-4 mt-4 space-y-4 overflow-y-auto">

        {/* Audio player card */}
        <div className="bg-primary-900 rounded-2xl p-6 text-center shadow-md">
          <p className="text-primary-200 text-xs mb-3 font-semibold uppercase tracking-widest">
            Dengarkan Audio Ayat
          </p>
          <button onClick={toggleAudio} disabled={audioLoading}
            className={cn(
              'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 transition-all active:scale-95',
              isPlaying ? 'bg-white text-primary-900' : 'bg-white/20 text-white hover:bg-white/30'
            )}>
            {audioLoading ? <Loader2 className="w-7 h-7 animate-spin" /> :
             isPlaying    ? <Pause className="w-7 h-7" fill="currentColor" /> :
                            <Play  className="w-7 h-7 fill-current ml-1" />}
          </button>
          <p className="text-white/60 text-xs">
            {isPlaying ? 'â-¶ Sedang diputar...' : 'Tap untuk memutar'}
          </p>
        </div>

        {/* Answer options */}
        <div className="space-y-2">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-widest px-1">
            Pilih jawaban yang benar:
          </p>
          {q.options.map((opt) => {
            const isSelected = selected === opt.key;
            const showResult = selected !== null;
            return (
              <button key={opt.key} onClick={() => pickAnswer(opt)} disabled={selected !== null}
                className={cn(
                  'w-full text-left px-4 py-3.5 rounded-2xl border-2 transition-all duration-200 text-sm font-medium',
                  !showResult
                    ? 'bg-white border-gray-100 hover:border-primary-300 hover:bg-primary-50'
                    : opt.correct
                    ? 'bg-green-50 border-green-400 text-green-800'
                    : isSelected
                    ? 'bg-red-50 border-red-400 text-red-800'
                    : 'bg-white border-gray-100 text-gray-400 opacity-60'
                )}>
                <div className="flex items-center gap-3">
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                    !showResult ? 'bg-gray-100 text-gray-500' :
                    opt.correct ? 'bg-green-500 text-white' :
                    isSelected  ? 'bg-red-500 text-white' :
                                  'bg-gray-100 text-gray-400'
                  )}>
                    {!showResult ? '' : opt.correct ? 'âœ"' : isSelected ? 'âœ--' : ''}
                  </span>
                  {opt.key}
                </div>
              </button>
            );
          })}
        </div>

        {/* Show answer + Arabic text after selection */}
        {selected !== null && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-fade-in">
            <p className="text-gray-400 text-xs mb-1">Ayat</p>
            <p className="font-arabic text-right text-xl leading-[2.8] text-gray-900 mb-3" dir="rtl" lang="ar">
              {q.arabicAyah}
            </p>
            <p className="text-gray-500 text-sm italic">{q.translationAyah}</p>
          </div>
        )}

        {/* Next button */}
        {selected !== null && (
          <button onClick={next}
            className="w-full py-3.5 bg-primary-900 text-white rounded-2xl font-semibold text-sm
                       hover:bg-primary-700 active:scale-[0.98] transition-all animate-fade-in">
            {index + 1 >= questions.length ? 'Lihat Hasil' : 'Soal Berikutnya â†''}
          </button>
        )}
      </div>
    </div>
  );
}

