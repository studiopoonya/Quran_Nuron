import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Search, X, ChevronRight, Loader2 } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';

function useDebounce(value, delay) {
  const [d, setD] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setD(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return d;
}

const BADGE_COLORS = [
  { bg: '#EFF6FF', text: '#1D4ED8' },
  { bg: '#F0FDF4', text: '#166534' },
  { bg: '#F5F3FF', text: '#6D28D9' },
  { bg: '#FFF7ED', text: '#C2410C' },
  { bg: '#FFF1F2', text: '#BE123C' },
  { bg: '#FEFCE8', text: '#854D0E' },
];

export default function DoaPage() {
  const navigate = useNavigate();

  const [duas, setDuas]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [query, setQuery]     = useState('');

  const debounced = useDebounce(query, 250);

  const loadDuas = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const cached = sessionStorage.getItem('doa_list_v2');
      if (cached) { setDuas(JSON.parse(cached)); setLoading(false); return; }

      const res  = await fetch('https://api.myquran.com/v2/doa/semua');
      const json = await res.json();
      const raw  = json.data ?? [];

      // Tambah index sebagai id untuk routing
      const data = raw.map((d, i) => ({ ...d, _idx: i }));

      setDuas(data);
      sessionStorage.setItem('doa_list_v2', JSON.stringify(data));
    } catch { setError('Gagal memuat daftar doa.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadDuas(); }, [loadDuas]);

  const filtered = duas.filter(d => {
    if (!debounced) return true;
    const q = debounced.toLowerCase();
    return (
      d.judul?.toLowerCase().includes(q) ||
      d.source?.toLowerCase().includes(q) ||
      d.artinya?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen pb-28 md:pb-8 animate-fade-in" style={{ background: '#F4F6FC' }}>

      {/* Header */}
      <header className="relative overflow-hidden px-4 pt-14 pb-5"
        style={{ background: 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)' }}>
        <div className="absolute top-0 right-0 w-52 h-52 rounded-full pointer-events-none"
          style={{ background:'radial-gradient(circle,rgba(96,165,250,0.18) 0%,transparent 70%)', transform:'translate(30%,-30%)' }} />

        <div className="relative flex items-center gap-3 mb-5">
          <button onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
            style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-white text-xl font-bold leading-tight">Doa Harian</h1>
            <p className="text-blue-300 text-xs mt-0.5">
              {duas.length > 0 ? `${duas.length} doa tersedia` : 'Kumpulan doa pilihan'}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari nama doa..."
            className="w-full h-10 pl-10 pr-9 bg-white rounded-xl text-sm text-gray-900
                       placeholder-gray-400 border-0 shadow-sm
                       focus:outline-none focus:ring-2 focus:ring-primary-400 transition"
          />
          {query && (
            <button onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <main className="px-4 pt-3">

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            <p className="text-gray-400 text-sm">Memuat daftar doa...</p>
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-16">
            <p className="text-red-500 text-sm mb-4">{error}</p>
            <button onClick={loadDuas}
              className="px-5 py-2 bg-primary-900 text-white rounded-xl text-sm font-semibold">
              Coba Lagi
            </button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🤲</p>
            <p className="text-gray-500 text-sm">
              Doa tidak ditemukan untuk <b>"{query}"</b>
            </p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="space-y-2 pb-4">
            {query && (
              <p className="text-gray-400 text-xs px-1 mb-1">{filtered.length} hasil</p>
            )}
            {filtered.map((doa, i) => {
              const c = BADGE_COLORS[i % BADGE_COLORS.length];
              return (
                <Link
                  key={doa._idx}
                  to={`/doa/${doa._idx}`}
                  className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl
                             px-4 py-3.5 active:scale-[0.98] transition-all animate-slide-up"
                  style={{ boxShadow:'0 1px 4px rgba(0,0,0,0.05)', animationDelay:`${Math.min(i*35,400)}ms` }}
                >
                  {/* Nomor */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold"
                    style={{ background: c.bg, color: c.text }}>
                    {doa._idx + 1}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm leading-tight truncate">
                      {doa.judul}
                    </p>
                    {doa.source && (
                      <p className="text-gray-400 text-xs mt-0.5 truncate">{doa.source}</p>
                    )}
                  </div>

                  {/* Arabic preview */}
                  <p className="font-arabic text-gray-400 text-base flex-shrink-0 max-w-[70px] truncate text-right"
                    dir="rtl" lang="ar">
                    {(doa.doa ?? '').slice(0, 15)}
                  </p>

                  <ChevronRight className="w-4 h-4 text-gray-200 flex-shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
