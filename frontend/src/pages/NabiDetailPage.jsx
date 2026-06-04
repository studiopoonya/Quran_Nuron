import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, MapPin, Clock, Loader2,
  Play, Pause, SkipForward, Square, Volume2,
} from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';
import { NABI_LIST } from './NabiPage';

const API_URL = 'https://raw.githubusercontent.com/AzharRivaldi/Kisah-25-Nabi/master/Kisah25Nabi/app/src/main/assets/kisahnabi.json';

function splitPanels(text = '') {
  const sentences = text.replace(/\.\s+/g, '.|').split('|').map(s => s.trim()).filter(Boolean);
  const panels = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + ' ' + s).trim().length > 250 && cur.length > 80) {
      panels.push(cur.trim());
      cur = s;
    } else {
      cur = (cur + ' ' + s).trim();
    }
  }
  if (cur) panels.push(cur.trim());
  return panels;
}

const PANEL_COLORS = [
  { bg: '#FFF9E6', strip: '#F59E0B', stripText: '#92400E', dot: '#FDE68A' },
  { bg: '#EFF6FF', strip: '#3B82F6', stripText: '#1E3A8A', dot: '#BFDBFE' },
  { bg: '#F0FDF4', strip: '#10B981', stripText: '#065F46', dot: '#BBF7D0' },
  { bg: '#FDF4FF', strip: '#A855F7', stripText: '#581C87', dot: '#E9D5FF' },
  { bg: '#FFF1F2', strip: '#F43F5E', stripText: '#881337', dot: '#FECDD3' },
  { bg: '#FFFBEB', strip: '#D97706', stripText: '#78350F', dot: '#FDE68A' },
];

const NARASI = [
  'Dikisahkan...', 'Pada suatu hari...', 'Maka berfirmanlah Allah...',
  'Lalu terjadilah...', 'Diceritakan...', 'Kemudian...', 'Setelah itu...',
  'Dan sungguh...', 'Sesungguhnya...', 'Berkata ia...',
];

// ── Google Translate TTS (lebih natural) ────────────────────────────────────
// Normalisasi teks agar diucapkan natural oleh TTS Indonesia
function normalizeText(text) {
  return text
    // Singkatan Islam — semua variasi: SWT / SWT. / S.W.T / s.w.t
    .replace(/[Ss]\.?[Ww]\.?[Tt]\.?/g,       'Subhanahu wa taala')
    .replace(/[Ss]\.?[Aa]\.?[Ww]\.?/g,       'shallallahu alaihi wa sallam')
    .replace(/\b[Aa]\.?[Ss]\.?\b/g,           'alaihissalam')
    .replace(/\b[Rr]\.?[Aa]\.?\b/g,           'radhiyallahu anhu')
    .replace(/\b[Aa]\.?[Ss]\.?\s*([Ww]\.?[Aa]\.?)/g, 'alaihissalam wa') // AS wa
    // Singkatan umum Indonesia
    .replace(/\bSWT\b/gi,  'Subhanahu wa taala')
    .replace(/\bSAW\b/gi,  'shallallahu alaihi wa sallam')
    .replace(/\bYME\b/gi,  'Yang Maha Esa')
    .replace(/\bSVT\b/gi,  'Subhanahu wa taala')
    // Simbol dan karakter yang mungkin dibaca aneh
    .replace(/["""'']/g,   ' ')
    .replace(/[–—]/g,      ', ')
    .replace(/\s+/g,       ' ')
    .trim();
}

// Split teks per panel menjadi chunk ≤180 karakter di batas kalimat
function toChunks(text, maxLen = 180) {
  const clean = normalizeText(text);

  const parts = clean.match(/[^.!?,]+[.!?,]*/g) ?? [clean];
  const chunks = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + p).length > maxLen && cur) { chunks.push(cur.trim()); cur = p; }
    else cur += p;
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks;
}

// Proxy lewat Laravel backend agar tidak kena CORS block
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
function ttsUrl(text, voice = 'gadis') {
  return `${API_BASE}/tts?lang=id&voice=${voice}&text=${encodeURIComponent(text)}`;
}

// ── TTS Hook ─────────────────────────────────────────────────────────────────
function useTTS() {
  const [playing, setPlaying]   = useState(false);
  const [panelIdx, setPanelIdx] = useState(-1);
  const audioRef                = useRef(null);
  const rejectRef               = useRef(null);
  const panelIdxRef             = useRef(-1);
  const resumeRef               = useRef(null);
  const sessionRef              = useRef(0);
  const voiceRef                = useRef('gadis'); // 'gadis' | 'ardi'

  const syncPanel = (idx) => { panelIdxRef.current = idx; setPanelIdx(idx); };

  const abortCurrent = useCallback(() => {
    sessionRef.current++;             // invalidate loop lama
    if (rejectRef.current) { rejectRef.current(new Error('aborted')); rejectRef.current = null; }
    if (audioRef.current)  { audioRef.current.pause(); audioRef.current.src = ''; audioRef.current = null; }
    window.speechSynthesis.cancel();
  }, []);

  const stop = useCallback(() => {
    resumeRef.current = null;
    abortCurrent();
    setPlaying(false);
    syncPanel(-1);
  }, [abortCurrent]);

  const pause = useCallback(() => {
    // Simpan posisi audio sebelum abort
    if (audioRef.current && audioRef.current.src) {
      resumeRef.current = {
        url:      audioRef.current.src,
        time:     audioRef.current.currentTime,
        panelIdx: panelIdxRef.current,
      };
    } else {
      resumeRef.current = { url: null, time: 0, panelIdx: panelIdxRef.current };
    }
    abortCurrent();
    setPlaying(false);
  }, [abortCurrent]);

  // Putar audio dari URL, opsional mulai dari startTime (detik)
  const playUrl = useCallback((url, startTime = 0) => new Promise((resolve, reject) => {
    rejectRef.current = reject;
    const a = new Audio(url);
    audioRef.current = a;
    if (startTime > 0) {
      a.addEventListener('loadedmetadata', () => {
        a.currentTime = Math.min(startTime, (a.duration || 999) * 0.99);
      }, { once: true });
    }
    a.onended = () => { rejectRef.current = null; resolve(); };
    a.onerror = () => { rejectRef.current = null; reject(new Error('audio error')); };
    a.play().catch((e) => { rejectRef.current = null; reject(e); });
  }), []);

  // Fallback: Web Speech API
  const fallbackSpeak = useCallback((text) => new Promise((resolve, reject) => {
    rejectRef.current = reject;
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'id-ID'; utt.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(v => v.lang.startsWith('id')) ?? voices.find(v => v.lang.startsWith('ms'));
    if (v) utt.voice = v;
    utt.onend  = () => { rejectRef.current = null; resolve(); };
    utt.onerror = () => { rejectRef.current = null; reject(new Error('speech error')); };
    window.speechSynthesis.speak(utt);
  }), []);

  // Putar satu panel — terima session agar bisa dibatalkan saat session berubah
  const playPanel = useCallback(async (idx, panels, sid) => {
    if (sessionRef.current !== sid) return;
    syncPanel(idx);
    const chunks = toChunks(panels[idx]);
    for (const chunk of chunks) {
      if (sessionRef.current !== sid) return;
      try {
        await playUrl(ttsUrl(chunk, voiceRef.current));
        if (sessionRef.current === sid) await new Promise(r => setTimeout(r, 160));
      } catch (e) {
        if (sessionRef.current !== sid) return;
        try { await fallbackSpeak(chunk); } catch { return; }
      }
    }
    if (sessionRef.current === sid) await new Promise(r => setTimeout(r, 380));
  }, [playUrl, fallbackSpeak]);

  const playAll = useCallback(async (panels, startFrom = 0) => {
    // Ambil resume state sebelum abort (abort akan increment session)
    const saved = resumeRef.current;
    resumeRef.current = null;

    abortCurrent(); // increment sessionRef.current
    const sid = sessionRef.current;

    setPlaying(true);

    // Cek resume tersimpan untuk panel ini
    if (saved?.url && saved.panelIdx === startFrom) {
      syncPanel(startFrom);
      try {
        await playUrl(saved.url, saved.time);
      } catch { if (sessionRef.current !== sid) return; }
      startFrom++;
    }

    try {
      for (let i = startFrom; i < panels.length; i++) {
        if (sessionRef.current !== sid) return;
        await playPanel(i, panels, sid);
      }
    } catch { }

    if (sessionRef.current === sid) { setPlaying(false); syncPanel(-1); }
  }, [playPanel, playUrl, abortCurrent]);

  const setVoice = useCallback((v) => { voiceRef.current = v; }, []);

  useEffect(() => () => { abortCurrent(); }, [abortCurrent]);

  return { playing, panelIdx, playAll, pause, stop, setVoice, voiceRef };
}

// ── Comic Panel ─────────────────────────────────────────────────────────────
function ComicPanel({ text, index, total, nabiColor, isActive, onPlay }) {
  const theme   = PANEL_COLORS[index % PANEL_COLORS.length];
  const narasi  = NARASI[index % NARASI.length];
  const isQuote = text.length < 100;
  const isLast  = index === total - 1;
  const panelRef = useRef(null);

  // Auto-scroll ke panel aktif
  useEffect(() => {
    if (isActive && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isActive]);

  return (
    <div
      ref={panelRef}
      className="animate-slide-up transition-all duration-300"
      style={{
        animationDelay: `${Math.min(index * 60, 500)}ms`,
        border: isActive ? `3px solid ${nabiColor}` : '3px solid #1C1C1C',
        borderRadius: '8px',
        boxShadow: isActive
          ? `5px 5px 0px ${nabiColor}`
          : '5px 5px 0px #1C1C1C',
        overflow: 'hidden',
        background: theme.bg,
        transform: isActive ? 'scale(1.01)' : 'scale(1)',
      }}
    >
      {/* Narrator strip */}
      <div
        className="flex items-center justify-between px-3 py-1.5"
        style={{ background: isActive ? nabiColor : theme.strip, borderBottom: '2px solid #1C1C1C' }}
      >
        <span className="text-[10px] font-black uppercase tracking-widest italic"
          style={{ color: isActive ? 'white' : theme.stripText }}>
          {narasi}
        </span>
        <div className="flex items-center gap-2">
          {/* Play button per panel */}
          <button
            onClick={() => onPlay(index)}
            className="w-5 h-5 rounded-full flex items-center justify-center active:scale-90 transition-all"
            style={{ background: isActive ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.15)' }}
          >
            {isActive
              ? <Volume2 className="w-3 h-3 text-white" />
              : <Play className="w-2.5 h-2.5 text-white" />
            }
          </button>
          <span className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black text-white"
            style={{ background: '#1C1C1C' }}>
            {index + 1}
          </span>
        </div>
      </div>

      {/* Panel content */}
      <div
        className="relative p-4"
        style={{
          backgroundImage: `radial-gradient(circle, ${theme.dot}88 1px, transparent 1px)`,
          backgroundSize: '10px 10px',
        }}
      >
        {/* Glow indicator saat aktif */}
        {isActive && (
          <div
            className="absolute inset-0 pointer-events-none animate-pulse-soft"
            style={{ background: `${nabiColor}08` }}
          />
        )}

        {isQuote ? (
          <div className="relative mx-2 my-1 px-4 py-3 rounded-xl"
            style={{ background:'white', border:'2px solid #1C1C1C', boxShadow:'3px 3px 0 #1C1C1C' }}>
            <div className="absolute -bottom-3 left-6 w-4 h-4"
              style={{ borderLeft:'8px solid transparent', borderRight:'8px solid transparent', borderTop:'12px solid #1C1C1C' }} />
            <div className="absolute -bottom-2 left-7 w-3 h-3"
              style={{ borderLeft:'6px solid transparent', borderRight:'6px solid transparent', borderTop:'10px solid white' }} />
            <p className="text-gray-800 text-sm font-semibold leading-relaxed italic">
              &ldquo;{text}&rdquo;
            </p>
          </div>
        ) : (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-11 h-12 rounded-lg flex items-center justify-center"
              style={{ background: nabiColor, border:'2px solid #1C1C1C', boxShadow:'2px 2px 0 #1C1C1C' }}>
              <p className="font-arabic text-white text-lg font-bold leading-none">نبي</p>
            </div>
            <p className="text-gray-800 text-sm leading-relaxed text-justify flex-1">
              <span className="float-none font-black text-3xl leading-none mr-1.5 -mt-0.5"
                style={{ color: theme.strip, float: 'left' }}>
                {text[0]}
              </span>
              {text.slice(1)}
            </p>
          </div>
        )}

        {isLast && (
          <div className="mt-4 text-center py-2 rounded-lg font-black text-sm tracking-widest uppercase italic"
            style={{ background: nabiColor, color:'white', border:'2px solid #1C1C1C' }}>
            ✦ Tamat ✦
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function NabiDetailPage() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const nabi = NABI_LIST[Number(id)];
  const { playing, panelIdx, playAll, pause, stop, setVoice, voiceRef } = useTTS();
  const [selectedVoice, setSelectedVoice] = useState('gadis');
  const changeVoice = (v) => { setSelectedVoice(v); setVoice(v); if (playing) stop(); };

  const [panels, setPanels]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (!nabi?.hasStory) { setLoading(false); return; }
    async function load() {
      try {
        const cached = sessionStorage.getItem('nabi_stories');
        let stories;
        if (cached) stories = JSON.parse(cached);
        else {
          const res = await fetch(API_URL);
          stories   = await res.json();
          sessionStorage.setItem('nabi_stories', JSON.stringify(stories));
        }
        const found = stories.find(s => s.name?.toLowerCase().includes(nabi.name.toLowerCase()));
        if (found) setPanels(splitPanels(found.description));
      } catch { setError('Gagal memuat kisah.'); }
      finally { setLoading(false); }
    }
    load();
  }, [id, nabi]);

  if (!nabi) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'#F4F6FC' }}>
      <p className="text-gray-400">Nabi tidak ditemukan.</p>
    </div>
  );

  return (
    <div className="min-h-screen pb-28 animate-fade-in" style={{ background:'#F4F6FC' }}>

      {/* ── COVER ──────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden" style={{ background: nabi.color, borderBottom:'4px solid #1C1C1C' }}>
        <div className="absolute inset-0 opacity-15"
          style={{ backgroundImage:'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize:'14px 14px' }} />
        <div className="absolute inset-0 opacity-8"
          style={{ background:'repeating-linear-gradient(45deg, white 0px, white 1px, transparent 1px, transparent 12px)' }} />

        <div className="relative px-4 pt-14 pb-5">
          <button onClick={() => { stop(); navigate(-1); }}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white mb-5 active:scale-90 transition-all"
            style={{ background:'rgba(0,0,0,0.25)', border:'2px solid rgba(255,255,255,0.4)' }}>
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="inline-block px-3 py-0.5 mb-3 text-[10px] font-black uppercase tracking-widest"
            style={{ background:'white', color: nabi.color, border:'2px solid #1C1C1C', boxShadow:'2px 2px 0 #1C1C1C', borderRadius:'4px' }}>
            ✦ Kisah Para Nabi ✦
          </div>

          <div className="mb-3 px-4 py-3 text-center animate-slide-down"
            style={{ background:'rgba(0,0,0,0.2)', border:'3px solid rgba(255,255,255,0.5)', borderRadius:'12px', boxShadow:'4px 4px 0 rgba(0,0,0,0.2)', animationDelay:'50ms' }}>
            <p className="font-arabic text-white text-5xl font-bold leading-loose" dir="rtl" lang="ar">{nabi.arab}</p>
            <h1 className="text-white text-xl font-black mt-1">{nabi.fullName}</h1>
          </div>

          <div className="flex gap-2 justify-center animate-fade-in" style={{ animationDelay:'200ms' }}>
            {[{ icon: Clock, text:`${nabi.usia} tahun` }, { icon: MapPin, text: nabi.lokasi.split('&')[0].trim() }].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold"
                style={{ background:'rgba(0,0,0,0.25)', color:'white', border:'2px solid rgba(255,255,255,0.3)' }}>
                <Icon className="w-3 h-3" />{text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── AUDIO PLAYER ───────────────────────────────────────────────────── */}
      {panels.length > 0 && (
        <div className="mx-4 mt-4 rounded-2xl overflow-hidden animate-slide-up"
          style={{ border:'3px solid #1C1C1C', boxShadow:'4px 4px 0 #1C1C1C', background:'white' }}>

          {/* Strip atas */}
          <div className="px-4 py-2 flex items-center gap-2"
            style={{ background: nabi.color, borderBottom:'2px solid #1C1C1C' }}>
            <Volume2 className="w-4 h-4 text-white" />
            <p className="text-white text-xs font-black uppercase tracking-widest">Mode Audio</p>
            {panelIdx >= 0 && (
              <span className="ml-auto text-white/80 text-[10px] font-bold">
                Panel {panelIdx + 1} / {panels.length}
              </span>
            )}
          </div>

          <div className="px-4 py-3">
            <p className="text-gray-500 text-xs mb-2">
              Dengarkan kisah {nabi.name} tanpa harus membaca
            </p>

            {/* Voice selector */}
            <div className="flex gap-2 mb-3">
              {[
                { key: 'gadis', label: 'Gadis', desc: 'Wanita', emoji: '👩' },
                { key: 'ardi',  label: 'Ardi',  desc: 'Pria',   emoji: '👨' },
              ].map(({ key, label, desc, emoji }) => (
                <button
                  key={key}
                  onClick={() => changeVoice(key)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95"
                  style={{
                    background: selectedVoice === key ? nabi.color : '#F3F4F6',
                    color:      selectedVoice === key ? 'white'    : '#6B7280',
                    border:     selectedVoice === key ? `2px solid #1C1C1C` : '2px solid #E5E7EB',
                    boxShadow:  selectedVoice === key ? '2px 2px 0 #1C1C1C' : 'none',
                  }}
                >
                  <span>{emoji}</span> {label} <span className="opacity-70">({desc})</span>
                </button>
              ))}
            </div>

            {/* Progress bar */}
            {panelIdx >= 0 && (
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3" style={{ border:'1.5px solid #1C1C1C' }}>
                <div className="h-full rounded-full transition-all duration-500"
                  style={{ width:`${((panelIdx + 1) / panels.length) * 100}%`, background: nabi.color }} />
              </div>
            )}

            {/* Kontrol */}
            <div className="flex gap-2">
              {/* Play / Pause / Resume */}
              {!playing && panelIdx === -1 && (
                <button onClick={() => playAll(panels)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white active:scale-95 transition-all"
                  style={{ background: nabi.color, border:'2px solid #1C1C1C', boxShadow:'3px 3px 0 #1C1C1C' }}>
                  <Play className="w-4 h-4" />
                  Putar Semua
                </button>
              )}
              {playing && (
                <button onClick={pause}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white active:scale-95 transition-all"
                  style={{ background:'#374151', border:'2px solid #1C1C1C', boxShadow:'3px 3px 0 #1C1C1C' }}>
                  <Pause className="w-4 h-4" />
                  Jeda
                </button>
              )}
              {!playing && panelIdx >= 0 && (
                <button onClick={() => playAll(panels, panelIdx)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white active:scale-95 transition-all"
                  style={{ background: nabi.color, border:'2px solid #1C1C1C', boxShadow:'3px 3px 0 #1C1C1C' }}>
                  <Play className="w-4 h-4" />
                  Lanjutkan
                </button>
              )}

              {/* Skip panel */}
              {(playing || panelIdx >= 0) && panelIdx < panels.length - 1 && (
                <button onClick={() => playAll(panels, panelIdx + 1)}
                  className="px-4 flex items-center justify-center gap-1 py-3 rounded-xl font-bold text-sm active:scale-95 transition-all"
                  style={{ background:'#F3F4F6', border:'2px solid #1C1C1C', boxShadow:'3px 3px 0 #1C1C1C' }}>
                  <SkipForward className="w-4 h-4 text-gray-600" />
                </button>
              )}

              {/* Stop */}
              {(playing || panelIdx >= 0) && (
                <button onClick={stop}
                  className="px-4 flex items-center justify-center py-3 rounded-xl active:scale-95 transition-all"
                  style={{ background:'#FEE2E2', border:'2px solid #1C1C1C', boxShadow:'3px 3px 0 #1C1C1C' }}>
                  <Square className="w-4 h-4 text-red-500" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── COMIC PANELS ───────────────────────────────────────────────────── */}
      <div className="px-3 pt-4 space-y-4">
        {loading && (
          <div className="flex flex-col items-center py-16 gap-3">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: nabi.color }} />
            <p className="text-gray-400 text-sm">Memuat kisah...</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-lg p-4 text-center"
            style={{ border:'3px solid #1C1C1C', boxShadow:'4px 4px 0 #1C1C1C', background:'#FFF1F2' }}>
            <p className="text-red-600 text-sm font-bold">{error}</p>
          </div>
        )}

        {!loading && !error && panels.map((text, i) => (
          <ComicPanel
            key={i}
            text={text}
            index={i}
            total={panels.length}
            nabiColor={nabi.color}
            isActive={panelIdx === i}
            onPlay={() => playAll(panels, i)}
          />
        ))}

        {!loading && !error && panels.length === 0 && (
          <div className="text-center py-12 mx-2 rounded-lg animate-scale-in"
            style={{ border:'3px solid #1C1C1C', boxShadow:'5px 5px 0 #1C1C1C', background:'#FFFDE7' }}>
            <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ background: nabi.color, border:'3px solid #1C1C1C', boxShadow:'3px 3px 0 #1C1C1C' }}>
              <p className="font-arabic text-white text-3xl">{nabi.arab.split(' ')[0]}</p>
            </div>
            <p className="font-black text-gray-800 text-lg uppercase">{nabi.fullName}</p>
            <div className="inline-block mt-2 px-4 py-1 text-sm font-bold italic"
              style={{ background:'#F59E0B', border:'2px solid #1C1C1C', borderRadius:'4px', boxShadow:'2px 2px 0 #1C1C1C' }}>
              Segera Hadir!
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
