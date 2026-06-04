import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Share2, Loader2, BookOpen } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';

export default function DoaDetailPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [doa, setDoa]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true); setError('');
      try {
        // Ambil dari cache list baru (by _idx)
        const cached = sessionStorage.getItem('doa_list_v2');
        if (cached) {
          const list  = JSON.parse(cached);
          const found = list.find(d => String(d._idx) === String(id));
          if (found) { setDoa(found); setLoading(false); return; }
        }

        // Fallback: fetch ulang semua lalu ambil by index
        const res  = await fetch('https://api.myquran.com/v2/doa/semua');
        const json = await res.json();
        const raw  = (json.data ?? []).map((d, i) => ({ ...d, _idx: i }));
        sessionStorage.setItem('doa_list_v2', JSON.stringify(raw));
        const found = raw.find(d => String(d._idx) === String(id));
        setDoa(found ?? null);
      } catch { setError('Gagal memuat doa.'); }
      finally { setLoading(false); }
    }
    load();
  }, [id]);

  const handleShare = async () => {
    if (!doa) return;
    const arab = doa.doa ?? '';
    const text = `${doa.judul}\n\n${arab}\n\n${doa.artinya ?? ''}`;
    if (navigator.share) {
      await navigator.share({ title: doa.judul, text }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="px-4 pt-14 pb-4 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="h-5 bg-gray-100 rounded-lg w-36 animate-pulse" />
      </header>
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    </div>
  );

  // ── Error ───────────────────────────────────────────────────────────────────
  if (error || !doa) return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="px-4 pt-14 pb-4 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600">
          <ChevronLeft className="w-5 h-5" />
        </button>
      </header>
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <p className="text-gray-400 text-sm">{error || 'Doa tidak ditemukan.'}</p>
        <button onClick={() => navigate(-1)}
          className="px-5 py-2 bg-primary-900 text-white rounded-xl text-sm font-semibold">
          Kembali
        </button>
      </div>
    </div>
  );

  // Field mapping: myquran API (doa, artinya) atau equran API (arab/ar, latin/tr, idn/artinya)
  const arab  = doa.doa   ?? doa.arab ?? doa.ar ?? '';
  const latin = doa.latin ?? doa.tr   ?? '';
  const indo  = doa.artinya ?? doa.idn ?? '';
  const about = doa.source ?? doa.tentang ?? '';

  // ── Content ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pb-28 md:pb-8 animate-fade-in" style={{ background: '#F4F6FC' }}>

      {/* Header -- dark gradient, unified theme */}
      <header className="relative overflow-hidden px-4 pt-14 pb-6"
        style={{ background: 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)' }}>
        <div className="absolute top-0 right-0 w-52 h-52 rounded-full pointer-events-none"
          style={{ background:'radial-gradient(circle,rgba(96,165,250,0.18) 0%,transparent 70%)', transform:'translate(30%,-30%)' }} />

        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
              style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={handleShare}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
              style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
              <Share2 className="w-4 h-4" />
            </button>
          </div>
          <h1 className="text-white text-xl font-bold leading-tight">{doa.judul}</h1>
          {(doa.source ?? doa.grup) && (
            <span className="inline-block mt-2 text-[10px] font-bold text-blue-200
                             bg-white/10 px-3 py-1 rounded-full border border-white/15">
              {doa.source ?? doa.grup}
            </span>
          )}
        </div>
      </header>

      <main className="px-4 pt-4 space-y-3">

        {/* Arabic */}
        <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.05)]"
          style={{ boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Arab</p>
          <p className="font-arabic text-right text-2xl text-gray-900 leading-[2.8]" dir="rtl" lang="ar">
            {arab}
          </p>
        </div>

        {/* Latin */}
        {latin && (
          <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.05)]"
            style={{ boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Latin</p>
            <p className="text-primary-700 text-sm italic leading-relaxed">{latin}</p>
          </div>
        )}

        {/* Artinya */}
        {indo && (
          <div className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.05)]"
            style={{ boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Artinya</p>
            <p className="text-gray-700 text-sm leading-relaxed">{indo}</p>
          </div>
        )}

      </main>

      <BottomNav />
    </div>
  );
}
