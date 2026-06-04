import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen, Clock, Compass, Gamepad2, Heart,
  ChevronRight, Sparkles, Moon, LogOut, Scroll,
} from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';
import { useAuth } from '@/context/AuthContext';

// ── Theme constants ───────────────────────────────────────────────────────────
const HEADER_GRADIENT = 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)';
const BG = '#F4F6FC';

const MENU = [
  { to: '/shalat', icon: Clock,     label: 'Jadwal Shalat',    sub: 'Waktu shalat hari ini',   iconBg: '#0D9488', iconFg: '#FFFFFF' },
  { to: '/qiblat', icon: Compass,   label: 'Arah Qiblat',      sub: 'Kompas digital',           iconBg: '#D97706', iconFg: '#FFFFFF' },
  { to: '/dzikir', icon: Sparkles,  label: 'Dzikir & Tasbih',  sub: 'Counter dzikir harian',   iconBg: '#059669', iconFg: '#FFFFFF' },
  { to: '/doa',    icon: Heart,     label: 'Doa Harian',       sub: 'Kumpulan doa pilihan',     iconBg: '#7C3AED', iconFg: '#FFFFFF' },
  { to: '/kisah',  icon: Scroll,    label: 'Kisah Para Nabi',  sub: 'Segera hadir',             iconBg: '#4F46E5', iconFg: '#FFFFFF' },
  { to: '/game',   icon: Gamepad2,  label: 'Game Islami',      sub: 'Tebak & Sambung ayat',    iconBg: '#E11D48', iconFg: '#FFFFFF' },
];

const DAILY = {
  arab: 'إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
  indo: 'Sesungguhnya bersama kesulitan ada kemudahan.',
  ref:  'QS. Al-Insyirah: 6',
};

const PRAYER_LABELS = { imsak:'Imsak', subuh:'Subuh', dhuha:'Dhuha', dzuhur:'Dzuhur', ashar:'Ashar', maghrib:'Maghrib', isya:"Isya'" };
const PRAYER_ORDER  = ['imsak','subuh','dhuha','dzuhur','ashar','maghrib','isya'];

// ── Helpers ───────────────────────────────────────────────────────────────────
function cacheGet(key) {
  try {
    const r = localStorage.getItem(key);
    if (!r) return null;
    const { v, exp } = JSON.parse(r);
    return Date.now() > exp ? null : v;
  } catch { return null; }
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function toMins(t = '') {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function nowMins() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

function getNextPrayer(jadwal) {
  if (!jadwal) return null;
  const cur = nowMins();
  for (const key of PRAYER_ORDER) {
    const t = jadwal[key];
    if (!t) continue;
    const mins = toMins(t);
    if (mins > cur) return { key, label: PRAYER_LABELS[key], time: t, left: mins - cur };
  }
  return null;
}

function formatLeft(left) {
  if (!left) return '';
  const hh = Math.floor(left / 60), mm = left % 60;
  if (!hh) return `${mm} menit lagi`;
  if (!mm) return `${hh} jam lagi`;
  return `${hh} jam ${mm} mnt`;
}

function timeAgo(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1)  return 'Baru saja';
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

// ─────────────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { user, logout, isGuest } = useAuth();
  const navigate = useNavigate();
  const [lastRead,   setLastRead]   = useState(null);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [showLogout, setShowLogout] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const firstName = user?.name?.split(' ')[0] ?? 'Pengguna';
  const h = new Date().getHours();
  const greeting =
    h < 4  ? 'Selamat Malam' :
    h < 11 ? 'Selamat Pagi'  :
    h < 15 ? 'Selamat Siang' :
    h < 18 ? 'Selamat Sore'  : 'Selamat Malam';

  // Hitung next prayer dari cache shalat
  const refreshPrayer = useCallback(() => {
    try {
      const city = cacheGet('shalat_last_city');
      if (city) {
        const sch = cacheGet(`shalat_sch_${city.id}_${todayKey()}`);
        if (sch?.jadwal) setNextPrayer(getNextPrayer(sch.jadwal));
      }
    } catch {}
  }, []);

  useEffect(() => {
    // Last read
    try {
      const r = localStorage.getItem('quran_last_read');
      if (r) setLastRead(JSON.parse(r));
    } catch {}

    // Prayer countdown -- update setiap menit
    refreshPrayer();
    const id = setInterval(refreshPrayer, 60_000);
    return () => clearInterval(id);
  }, [refreshPrayer]);

  const dateStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  return (
    <div className="min-h-screen pb-28 md:pb-8 animate-fade-in" style={{ background: BG }}>

      {/* ── HERO HEADER ──────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden px-5 pt-14 pb-7"
        style={{ background: HEADER_GRADIENT }}>

        {/* Blur orbs */}
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full pointer-events-none"
          style={{ background:'radial-gradient(circle, rgba(96,165,250,0.2) 0%,transparent 70%)', transform:'translate(35%,-35%)' }} />
        <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full pointer-events-none"
          style={{ background:'radial-gradient(circle, rgba(167,139,250,0.18) 0%,transparent 70%)', transform:'translate(-35%,40%)' }} />

        <div className="relative">
          {/* Greeting row */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-blue-300 text-sm font-medium">{greeting} 👋</p>
              <h1 className="text-white text-3xl font-bold tracking-tight mt-0.5 leading-none">{firstName}</h1>
              <p className="text-blue-400/80 text-xs mt-1.5">{dateStr}</p>
            </div>

            {/* Logout button */}
            <div className="relative">
              <button
                onClick={() => setShowLogout((v) => !v)}
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white active:scale-90 transition-transform"
                style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.18)' }}
                aria-label="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>

              {/* Confirmation dropdown */}
              {showLogout && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowLogout(false)} />
                  <div className="absolute right-0 top-14 z-50 bg-white rounded-2xl overflow-hidden animate-fade-in"
                    style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.18)', minWidth: '170px' }}>
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-gray-900 text-sm font-semibold leading-tight">{user?.name}</p>
                      <p className="text-gray-400 text-xs mt-0.5 truncate">
                        {isGuest ? 'Mode Tamu' : user?.email}
                      </p>
                    </div>
                    {isGuest && (
                      <button
                        onClick={() => { setShowLogout(false); navigate('/login'); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-primary-700 hover:bg-primary-50 transition-colors text-sm font-semibold"
                      >
                        <LogOut className="w-4 h-4" />
                        Masuk / Daftar
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 transition-colors text-sm font-semibold"
                    >
                      <LogOut className="w-4 h-4" />
                      {isGuest ? 'Keluar dari Mode Tamu' : 'Keluar'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Shalat card -- full width */}
          <Link to="/shalat"
            className="block rounded-2xl p-4 active:scale-[0.98] transition-transform"
            style={{ background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.15)', backdropFilter:'blur(8px)' }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Moon className="w-3 h-3 text-blue-300" />
                  <p className="text-blue-300 text-[9px] font-bold uppercase tracking-wider">
                    {nextPrayer ? 'Shalat Berikutnya' : 'Jadwal Shalat'}
                  </p>
                </div>
                {nextPrayer ? (
                  <>
                    <p className="text-white font-bold text-2xl leading-none">{nextPrayer.label}</p>
                    <p className="text-blue-300 text-xs mt-1.5">{formatLeft(nextPrayer.left)}</p>
                  </>
                ) : (
                  <>
                    <p className="text-white font-bold text-xl">Lihat Jadwal</p>
                    <p className="text-blue-300 text-xs mt-1">Tap untuk buka</p>
                  </>
                )}
              </div>
              {nextPrayer && (
                <p className="text-white font-bold text-3xl font-mono tabular-nums">
                  {nextPrayer.time}
                </p>
              )}
            </div>
          </Link>
        </div>
      </header>

      {/* ── CONTENT ──────────────────────────────────────────────────────── */}
      <div className="px-4 pt-4 space-y-3">

        {/* Al-Quran CTA */}
        <Link to="/quran"
          className="flex items-center gap-4 bg-white rounded-2xl px-5 py-4 active:scale-[0.98] transition-transform animate-slide-up delay-100"
          style={{ boxShadow:'0 2px 12px rgba(30,58,138,0.08)', border:'1px solid rgba(30,58,138,0.06)' }}>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background:'linear-gradient(135deg,#1E3A8A,#3B82F6)', boxShadow:'0 4px 12px rgba(30,58,138,0.3)' }}>
            <BookOpen className="w-6 h-6 text-white" strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-gray-900 font-bold text-base leading-tight">
              {lastRead ? `Lanjut: ${lastRead.namaLatin}` : 'Buka Al-Quran'}
            </p>
            <p className="text-gray-400 text-xs mt-0.5">
              {lastRead ? `Surah ke-${lastRead.nomor} · ${lastRead.jumlahAyat} Ayat` : '114 Surah · 6.236 Ayat'}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300 flex-shrink-0" />
        </Link>

        {/* Daily ayah */}
        <div className="bg-white rounded-2xl overflow-hidden animate-slide-up delay-200"
          style={{ boxShadow:'0 2px 12px rgba(0,0,0,0.05)', border:'1px solid rgba(0,0,0,0.05)' }}>
          <div className="px-5 pt-4 pb-3">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Ayat Pilihan</p>
            </div>
            <p className="font-arabic text-right text-[1.55rem] text-gray-900 leading-[2.6]" dir="rtl" lang="ar">
              {DAILY.arab}
            </p>
          </div>
          <div className="px-5 py-3 bg-gray-50/70 flex items-center justify-between gap-3">
            <p className="text-gray-500 text-sm italic flex-1 leading-snug">"{DAILY.indo}"</p>
            <span className="text-[10px] font-bold bg-primary-100 text-primary-700
                             px-2.5 py-1 rounded-full flex-shrink-0 whitespace-nowrap">
              {DAILY.ref}
            </span>
          </div>
        </div>

        {/* Menu 2×2 */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3 px-0.5">Fitur Lainnya</p>
          <div className="grid grid-cols-2 gap-3">
            {MENU.map(({ to, icon: Icon, label, sub, iconBg, iconFg }, i) => (
              <Link key={to} to={to}
                className="bg-white rounded-2xl p-4 flex flex-col gap-3 active:scale-[0.97] transition-transform animate-slide-up"
                style={{ boxShadow:'0 2px 10px rgba(0,0,0,0.05)', border:'1px solid rgba(0,0,0,0.05)', animationDelay:`${300 + i * 60}ms` }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ background: iconBg, boxShadow:`0 4px 12px ${iconBg}55` }}>
                  <Icon className="w-5 h-5" style={{ color: iconFg }} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-gray-900 font-semibold text-sm leading-tight">{label}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
