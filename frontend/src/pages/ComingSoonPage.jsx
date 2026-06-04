import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Construction } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';

const HEADER_GRADIENT = 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)';

const PAGE_META = {
  '/shalat': { title: 'Jadwal Shalat',   arabic: 'الصَّلَاة',        desc: 'Fitur jadwal & pengingat waktu shalat sedang dalam pengembangan.' },
  '/doa':    { title: 'Doa & Dzikir',    arabic: 'الدُّعَاء',        desc: 'Fitur kumpulan doa harian sedang dalam pengembangan.' },
  '/qiblat': { title: 'Arah Qiblat',    arabic: 'الْقِبْلَة',       desc: 'Fitur kompas arah kiblat sedang dalam pengembangan.' },
  '/game':   { title: 'Game Islami',     arabic: 'اللُّعْبَة',       desc: 'Fitur game Islami interaktif sedang dalam pengembangan.' },
  '/kisah':  { title: 'Kisah Para Nabi', arabic: 'قِصَصُ الْأَنْبِيَاء', desc: 'Fitur kisah para nabi dan sahabat sedang dalam pengembangan.' },
};

export default function ComingSoonPage({ path }) {
  const navigate = useNavigate();
  const meta = PAGE_META[path] || {
    title:  'Segera Hadir',
    arabic: 'قَرِيبًا',
    desc:   'Fitur ini sedang dalam pengembangan.',
  };

  return (
    <div className="min-h-screen bg-[#F4F6FC] pb-28 md:pb-8">

      {/* Header */}
      <header className="relative overflow-hidden px-4 pt-14 pb-5"
        style={{ background: HEADER_GRADIENT }}>
        <div className="relative flex items-center gap-3">
          <button onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
            style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold text-lg">{meta.title}</h1>
        </div>
      </header>

      <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center mb-6"
          style={{ boxShadow: '0 4px 20px rgba(30,58,138,0.12)' }}>
          <Construction className="w-10 h-10 text-primary-700" />
        </div>

        <p className="font-arabic text-4xl text-primary-900 mb-3 leading-loose" dir="rtl" lang="ar">
          {meta.arabic}
        </p>

        <h2 className="text-gray-900 text-xl font-bold mb-1">{meta.title}</h2>
        <p className="text-primary-600 font-semibold text-sm mb-4">Segera Hadir</p>

        <p className="text-gray-400 text-sm max-w-xs leading-relaxed mb-8">
          {meta.desc} Tetap pantau update kami.
        </p>

        <button onClick={() => navigate('/')}
          className="px-6 py-3 text-white rounded-2xl font-semibold text-sm active:scale-95 transition-all"
          style={{ background: HEADER_GRADIENT, boxShadow: '0 4px 14px rgba(30,58,138,0.3)' }}>
          Kembali ke Beranda
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
