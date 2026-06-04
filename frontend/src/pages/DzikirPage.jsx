import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, RotateCcw } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';
import { cn } from '@/utils/cn';

const HEADER_GRADIENT = 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)';

const DZIKIR_LIST = [
  { id: 1, arab: 'سُبْحَانَ اللهِ',                 latin: 'Subhanallah',              indo: 'Maha Suci Allah',                            target: 33  },
  { id: 2, arab: 'الْحَمْدُ لِلَّهِ',                latin: 'Alhamdulillah',            indo: 'Segala puji bagi Allah',                     target: 33  },
  { id: 3, arab: 'اللهُ أَكْبَرُ',                    latin: 'Allahu Akbar',             indo: 'Allah Maha Besar',                           target: 34  },
  { id: 4, arab: 'أَسْتَغْفِرُ اللهَ',               latin: 'Astaghfirullah',           indo: 'Aku memohon ampun kepada Allah',             target: 100 },
  { id: 5, arab: 'لَا إِلَهَ إِلَّا اللهُ',           latin: 'La ilaha illallah',        indo: 'Tidak ada Tuhan selain Allah',              target: 100 },
  { id: 6, arab: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ',     latin: 'Subhanallahi wa bihamdih', indo: 'Maha Suci Allah dan segala puji bagi-Nya',  target: 100 },
];

// Partikel confetti — 12 arah merata
const PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 * Math.PI) / 180;
  const dist  = 70 + (i % 3) * 20;
  return {
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    color: ['#34D399','#60A5FA','#FBBF24','#F87171','#A78BFA','#FB923C'][i % 6],
    size:  [8,6,10,7,9,6][i % 6],
    delay: (i % 4) * 80,
  };
});

function Confetti({ active }) {
  if (!active) return null;
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 10 }}>
      {PARTICLES.map((p, i) => (
        <div key={i}
          className="absolute rounded-full animate-particle"
          style={{
            width: p.size, height: p.size,
            background: p.color,
            left: '50%', top: '50%',
            '--dx': `${p.dx}px`,
            '--dy': `${p.dy}px`,
            animationDelay: `${p.delay}ms`,
          }}
        />
      ))}
    </div>
  );
}

// SVG progress ring
function ProgressRing({ count, target, size = 200, done }) {
  const r      = (size - 16) / 2;
  const circ   = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(count / target, 1));

  return (
    <svg width={size} height={size}
      className={cn('absolute inset-0', done && 'animate-ring-glow')}>
      <circle cx={size/2} cy={size/2} r={r}
        fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={8} />
      <circle cx={size/2} cy={size/2} r={r}
        fill="none"
        stroke={done ? '#34D399' : 'rgba(255,255,255,0.9)'}
        strokeWidth={done ? 10 : 8}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 0.25s ease, stroke 0.4s ease, stroke-width 0.3s ease' }}
      />
    </svg>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function DzikirPage() {
  const navigate = useNavigate();

  const [selected, setSelected] = useState(null);
  const [count, setCount]       = useState(0);

  const dzikir = selected !== null ? DZIKIR_LIST[selected] : null;
  const done   = dzikir && count >= dzikir.target;

  const tap = useCallback(() => {
    if (!dzikir || count >= dzikir.target) return;
    setCount(c => c + 1);
    // Haptic feedback jika tersedia
    if (navigator.vibrate) navigator.vibrate(20);
  }, [dzikir, count]);

  const [showConfetti, setShowConfetti] = useState(false);
  const prevDone = useRef(false);

  // Trigger confetti sekali saat done pertama kali
  useEffect(() => {
    if (done && !prevDone.current) {
      setShowConfetti(true);
      if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
      setTimeout(() => setShowConfetti(false), 1200);
    }
    prevDone.current = !!done;
  }, [done]);

  const reset = () => { setCount(0); prevDone.current = false; };

  const back = () => {
    if (selected !== null) { setSelected(null); setCount(0); prevDone.current = false; }
    else navigate(-1);
  };

  // ── Pilih dzikir ──────────────────────────────────────────────────────────
  if (selected === null) {
    return (
      <div className="h-screen overflow-hidden flex flex-col bg-[#F4F6FC] animate-fade-in">

        {/* Header — compact */}
        <header className="flex-shrink-0 relative overflow-hidden px-4 pt-12 pb-4"
          style={{ background: HEADER_GRADIENT }}>
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle,rgba(52,211,153,0.2) 0%,transparent 70%)', transform: 'translate(30%,-30%)' }} />
          <div className="relative flex items-center gap-3">
            <button onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
              style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-white font-bold text-lg">Dzikir & Tasbih</h1>
              <p className="text-blue-300 text-xs">Pilih dzikir yang ingin dibaca</p>
            </div>
          </div>
        </header>

        {/* Grid — flex-1 + grid-rows-3 agar semua pas tanpa scroll */}
        <div className="flex-1 grid grid-cols-2 grid-rows-3 gap-3 px-4 pt-3 pb-24 overflow-hidden">
          {DZIKIR_LIST.map((d, i) => (
            <button
              key={d.id}
              onClick={() => { setSelected(i); setCount(0); }}
              className="flex flex-col items-center justify-evenly bg-white rounded-2xl
                         px-3 py-4 active:scale-[0.97] transition-all text-center animate-slide-up h-full"
              style={{
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                border: '1px solid rgba(0,0,0,0.05)',
                animationDelay: `${i * 60}ms`,
              }}
            >
              {/* Target badge */}
              <div className="w-10 h-10 rounded-xl flex items-center justify-center
                              text-sm font-bold text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg,#0D9488,#047857)', boxShadow:'0 3px 10px rgba(13,148,136,0.35)' }}>
                {d.target}
              </div>

              {/* Arabic */}
              <p className="font-arabic text-gray-700 text-xl leading-relaxed line-clamp-1" dir="rtl" lang="ar">
                {d.arab.split(' ').slice(0, 2).join(' ')}
              </p>

              {/* Latin + indo */}
              <div className="w-full space-y-0.5">
                <p className="text-gray-900 font-semibold text-[11px] leading-snug line-clamp-1 truncate">
                  {d.latin}
                </p>
                <p className="text-gray-400 text-[9px] leading-snug line-clamp-1 truncate">{d.indo}</p>
              </div>
            </button>
          ))}
        </div>

        <BottomNav />
      </div>
    );
  }

  // ── Counter ────────────────────────────────────────────────────────────────
  const RING_SIZE = 220;

  // Ring size responsif — lebih kecil jika done agar muat dengan tombol
  const RS = done ? 180 : RING_SIZE;

  return (
    <div className="h-screen overflow-hidden flex flex-col animate-fade-in"
      style={{ background: HEADER_GRADIENT }}>

      {/* Header */}
      <header className="flex-shrink-0 px-4 pt-12 pb-3 flex items-center justify-between">
        <button onClick={back}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
          style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
          <ChevronLeft className="w-5 h-5" />
        </button>
        <p className="text-white/60 text-xs font-bold uppercase tracking-widest">Dzikir</p>
        <button onClick={reset}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
          style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
          <RotateCcw className="w-4 h-4" />
        </button>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-evenly px-6 pb-20">

        {/* Arabic + latin + indo — slide down dari atas */}
        <div className="text-center animate-slide-down" style={{ animationDelay: '50ms' }}>
          <p className="font-arabic text-white text-4xl leading-[1.8] mb-1" dir="rtl" lang="ar">
            {dzikir.arab}
          </p>
          <p className="text-blue-200 text-base font-semibold">{dzikir.latin}</p>
          <p className="text-blue-300 text-sm mt-0.5">{dzikir.indo}</p>
        </div>

        {/* Ring counter button — scale-in dari tengah */}
        <div className="relative flex items-center justify-center animate-scale-in"
          style={{ width: RS, height: RS, animationDelay: '150ms' }}>

          {/* Ripple effect saat selesai */}
          {done && (
            <>
              <div className="absolute inset-0 rounded-full animate-ripple"
                style={{ border: '3px solid rgba(52,211,153,0.6)' }} />
              <div className="absolute inset-0 rounded-full animate-ripple"
                style={{ border: '3px solid rgba(52,211,153,0.4)', animationDelay: '200ms' }} />
            </>
          )}

          {/* Confetti particles */}
          <Confetti active={showConfetti} />

          <button
            onClick={tap}
            disabled={done}
            className={cn(
              'relative flex items-center justify-center rounded-full transition-all duration-300 w-full h-full',
              done ? 'cursor-default' : 'active:scale-[0.93]'
            )}
          >
            <ProgressRing count={count} target={dzikir.target} size={RS} done={done} />

            {/* Inner circle */}
            <div
              className="absolute rounded-full flex flex-col items-center justify-center transition-all duration-500"
              style={{
                width: RS - 32, height: RS - 32,
                background: done ? 'rgba(52,211,153,0.18)' : 'rgba(255,255,255,0.1)',
                border:     done ? '1px solid rgba(52,211,153,0.5)' : '1px solid rgba(255,255,255,0.15)',
              }}
            >
              {done ? (
                /* Check icon dengan bounce animation */
                <svg className="animate-check-bounce" width="52" height="52" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="11" stroke="#34D399" strokeWidth="1.5" />
                  <path d="M7 12.5l3.5 3.5 6.5-7" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <>
                  <p className="text-white text-6xl font-bold tabular-nums leading-none">{count}</p>
                  <p className="text-white/50 text-sm mt-1">dari {dzikir.target}</p>
                </>
              )}
            </div>
          </button>
        </div>

        {/* Bottom area — hint atau done state */}
        <div className="text-center w-full">
          {!done ? (
            <p className="text-blue-300/60 text-sm animate-fade-in" style={{ animationDelay: '300ms' }}>
              Tap lingkaran untuk menghitung
            </p>
          ) : (
            <div className="space-y-3 w-full px-4">
              {/* Teks selesai — slide up dengan delay */}
              <div className="text-center animate-slide-up" style={{ animationDelay: '100ms' }}>
                <p className="text-emerald-300 font-bold text-lg">Alhamdulillah! Selesai 🎉</p>
                <p className="text-blue-300/80 text-sm mt-0.5">
                  {dzikir.target}x {dzikir.latin}
                </p>
              </div>
              {/* Tombol — slide up dengan delay lebih lama */}
              <div className="flex gap-3 animate-slide-up" style={{ animationDelay: '250ms' }}>
                <button onClick={reset}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm text-white
                             flex items-center justify-center gap-2 active:scale-95 transition-all"
                  style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.2)' }}>
                  <RotateCcw className="w-4 h-4" /> Ulangi
                </button>
                <button onClick={() => { setSelected(null); setCount(0); prevDone.current = false; }}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm text-white
                             flex items-center justify-center gap-2 active:scale-95 transition-all"
                  style={{ background:'rgba(52,211,153,0.25)', border:'1px solid rgba(52,211,153,0.5)' }}>
                  Ganti Dzikir
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
