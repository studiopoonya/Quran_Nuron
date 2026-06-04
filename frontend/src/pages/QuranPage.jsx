import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, BookOpen, ChevronRight, ArrowRight } from 'lucide-react';
import { fetchSurahs } from '@/api/surahApi';
import { QuranPageSkeleton } from '@/components/ui/SkeletonLoader';
import { ErrorState } from '@/components/ui/ErrorState';
import { BottomNav } from '@/components/layout/BottomNav';
import { cn } from '@/utils/cn';

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// Gradient untuk nomor surah berdasarkan posisi (setiap 19 surah = 1 juz warna)
const NUMBER_GRADIENTS = [
  'from-blue-600 to-blue-800',
  'from-emerald-500 to-emerald-700',
  'from-violet-500 to-violet-700',
  'from-rose-500 to-rose-700',
  'from-amber-500 to-amber-700',
  'from-cyan-500 to-cyan-700',
];

const GRAD_COLORS = [
  { from: '#2563EB', to: '#1D4ED8' }, // blue
  { from: '#059669', to: '#047857' }, // emerald
  { from: '#7C3AED', to: '#6D28D9' }, // violet
  { from: '#DB2777', to: '#BE185D' }, // pink
  { from: '#D97706', to: '#B45309' }, // amber
  { from: '#0891B2', to: '#0E7490' }, // cyan
];

function SurahListItem({ surah, index }) {
  const c = GRAD_COLORS[Math.floor(index / 19) % GRAD_COLORS.length];
  const isMakki = surah.tempat_turun?.includes('mek') || surah.tempat_turun?.includes('mak');
  // Cap stagger at 400ms so long lists don't wait too long
  const delay = Math.min(index * 40, 400);

  return (
    <Link
      to={`/quran/${surah.id}`}
      className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5
                 border border-[rgba(0,0,0,0.05)] active:scale-[0.98] transition-all duration-150
                 animate-slide-up"
      style={{ boxShadow: '0 1px 6px rgba(0,0,0,0.05)', animationDelay: `${delay}ms` }}
    >
      {/* Nomor badge */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0
                   text-white text-sm font-bold"
        style={{ background:`linear-gradient(135deg,${c.from},${c.to})`, boxShadow:`0 3px 8px ${c.from}44` }}
      >
        {surah.nomor}
      </div>

      {/* Info -- 2 baris, tidak wrap */}
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-900 text-sm leading-tight truncate">
          {surah.nama_latin}
        </p>
        <p className="text-gray-400 text-xs mt-0.5 truncate">
          {surah.arti} · {surah.jumlah_ayat} Ayat
        </p>
      </div>

      {/* Kanan: badge + arabic + arrow */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className="text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
          style={{
            background: isMakki ? '#FEF3C7' : '#D1FAE5',
            color:      isMakki ? '#92400E' : '#065F46',
          }}
        >
          {isMakki ? 'Mekah' : 'Madinah'}
        </span>
        <p className="font-arabic text-lg text-gray-500 leading-none" dir="rtl" lang="ar">
          {surah.nama}
        </p>
        <ChevronRight className="w-4 h-4 text-gray-200 flex-shrink-0" />
      </div>
    </Link>
  );
}

export default function QuranPage() {
  const [surahs, setSurahs]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [query, setQuery]       = useState('');
  const searchRef               = useRef(null);
  const debouncedQuery          = useDebounce(query, 300);

  const loadSurahs = useCallback(async (q = '') => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSurahs({ q });
      setSurahs(res.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar surah.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSurahs(debouncedQuery); }, [debouncedQuery, loadSurahs]);

  const clearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-surface-50 pb-28 md:pb-8 animate-fade-in">

      {/* ── Header ── */}
      <header className="relative overflow-hidden px-4 pt-12 pb-6"
        style={{ background: 'linear-gradient(145deg, #172554 0%, #1E3A8A 50%, #1a4fa8 100%)' }}>
        {/* Orb */}
        <div className="absolute top-0 right-0 w-40 h-40 opacity-10 rounded-full"
          style={{ background: 'radial-gradient(circle, #93C5FD, transparent)', transform: 'translate(20%,-20%)' }} />

        <div className="relative mb-5">
          <h1 className="text-white text-2xl font-bold leading-tight">Al-Quran</h1>
          <p className="text-primary-300 text-sm mt-0.5">114 Surah · 6.236 Ayat</p>
        </div>

        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama surah atau artinya..."
            className="w-full h-11 pl-10 pr-10 bg-white rounded-xl text-sm
                       text-gray-900 placeholder-gray-400 border-0 shadow-sm
                       focus:outline-none focus:ring-2 focus:ring-primary-400 transition"
          />
          {query && (
            <button onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* ── Konten ── */}
      <main className="px-4 mt-4">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm animate-pulse">
                <div className="w-11 h-11 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32" />
                  <div className="h-3 bg-gray-200 rounded w-24" />
                </div>
                <div className="h-6 bg-gray-200 rounded w-16" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadSurahs(debouncedQuery)} />
        ) : surahs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center
                            justify-center mb-4">
              <BookOpen className="w-7 h-7 text-primary-700" />
            </div>
            <p className="text-gray-500 text-sm">
              Tidak ada surah yang cocok dengan <br />
              <span className="font-semibold text-gray-700">"{query}"</span>
            </p>
          </div>
        ) : (
          <>
            {debouncedQuery && (
              <p className="text-gray-500 text-xs mb-3 px-1">
                {surahs.length} hasil untuk "{debouncedQuery}"
              </p>
            )}
            <div className="space-y-2">
              {surahs.map((surah, i) => (
                <SurahListItem key={surah.id} surah={surah} index={i} />
              ))}
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
