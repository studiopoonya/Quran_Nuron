import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, BookOpen, Lock } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';

const HEADER_GRADIENT = 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)';

// 25 Nabi — 7 pertama punya kisah lengkap dari API
export const NABI_LIST = [
  { id: 0,  name: 'Adam',     fullName: 'Nabi Adam AS',      arab: 'آدَمَ',         usia: '930',  lokasi: 'Arab & India',       color: '#7C3AED', hasStory: true  },
  { id: 1,  name: 'Idris',    fullName: 'Nabi Idris AS',     arab: 'إِدْرِيسَ',     usia: '345',  lokasi: 'Irak & Mesir',       color: '#059669', hasStory: true  },
  { id: 2,  name: 'Nuh',      fullName: 'Nabi Nuh AS',       arab: 'نُوحًا',        usia: '950',  lokasi: 'Irak',               color: '#2563EB', hasStory: true  },
  { id: 3,  name: 'Hud',      fullName: 'Nabi Hud AS',       arab: 'هُودًا',        usia: '150',  lokasi: 'Yaman',              color: '#D97706', hasStory: true  },
  { id: 4,  name: 'Shaleh',   fullName: 'Nabi Shaleh AS',    arab: 'صَالِحًا',      usia: '280',  lokasi: 'Arab',               color: '#DC2626', hasStory: true  },
  { id: 5,  name: 'Ibrahim',  fullName: 'Nabi Ibrahim AS',   arab: 'إِبْرَاهِيمَ',  usia: '175',  lokasi: 'Irak & Palestina',   color: '#0D9488', hasStory: true  },
  { id: 6,  name: 'Ismail',   fullName: 'Nabi Ismail AS',    arab: 'إِسْمَاعِيلَ',  usia: '137',  lokasi: 'Arab',               color: '#7C3AED', hasStory: true  },
  { id: 7,  name: 'Luth',     fullName: 'Nabi Luth AS',      arab: 'لُوطًا',        usia: '175',  lokasi: 'Palestina',          color: '#059669', hasStory: false },
  { id: 8,  name: 'Ishaq',    fullName: 'Nabi Ishaq AS',     arab: 'إِسْحَاقَ',     usia: '180',  lokasi: 'Palestina',          color: '#2563EB', hasStory: false },
  { id: 9,  name: 'Yaqub',    fullName: 'Nabi Yaqub AS',     arab: 'يَعْقُوبَ',     usia: '147',  lokasi: 'Palestina',          color: '#D97706', hasStory: false },
  { id: 10, name: 'Yusuf',    fullName: 'Nabi Yusuf AS',     arab: 'يُوسُفَ',       usia: '110',  lokasi: 'Mesir',              color: '#DC2626', hasStory: false },
  { id: 11, name: 'Ayyub',    fullName: 'Nabi Ayyub AS',     arab: 'أَيُّوبَ',      usia: '93',   lokasi: 'Syiria & Yordania',  color: '#0D9488', hasStory: false },
  { id: 12, name: 'Syuaib',   fullName: 'Nabi Syuaib AS',    arab: 'شُعَيْبًا',     usia: '110',  lokasi: 'Madyan',             color: '#7C3AED', hasStory: false },
  { id: 13, name: 'Musa',     fullName: 'Nabi Musa AS',      arab: 'مُوسَى',        usia: '120',  lokasi: 'Mesir',              color: '#059669', hasStory: false },
  { id: 14, name: 'Harun',    fullName: 'Nabi Harun AS',     arab: 'هَارُونَ',      usia: '123',  lokasi: 'Mesir',              color: '#2563EB', hasStory: false },
  { id: 15, name: 'Zulkifli', fullName: 'Nabi Zulkifli AS',  arab: 'ذَا الْكِفْلِ', usia: '95',   lokasi: 'Irak',               color: '#D97706', hasStory: false },
  { id: 16, name: 'Daud',     fullName: 'Nabi Daud AS',      arab: 'دَاوُودَ',      usia: '100',  lokasi: 'Palestina',          color: '#DC2626', hasStory: false },
  { id: 17, name: 'Sulaiman', fullName: 'Nabi Sulaiman AS',  arab: 'سُلَيْمَانَ',   usia: '52',   lokasi: 'Palestina',          color: '#0D9488', hasStory: false },
  { id: 18, name: 'Ilyas',    fullName: 'Nabi Ilyas AS',     arab: 'إِلْيَاسَ',     usia: '—',    lokasi: 'Palestina',          color: '#7C3AED', hasStory: false },
  { id: 19, name: 'Ilyasa',   fullName: "Nabi Ilyasa' AS",   arab: 'الْيَسَعَ',     usia: '—',    lokasi: 'Palestina',          color: '#059669', hasStory: false },
  { id: 20, name: 'Yunus',    fullName: 'Nabi Yunus AS',     arab: 'يُونُسَ',       usia: '—',    lokasi: 'Irak',               color: '#2563EB', hasStory: false },
  { id: 21, name: 'Zakaria',  fullName: 'Nabi Zakaria AS',   arab: 'زَكَرِيَّا',    usia: '122',  lokasi: 'Palestina',          color: '#D97706', hasStory: false },
  { id: 22, name: 'Yahya',    fullName: 'Nabi Yahya AS',     arab: 'يَحْيَى',       usia: '30',   lokasi: 'Palestina',          color: '#DC2626', hasStory: false },
  { id: 23, name: 'Isa',      fullName: 'Nabi Isa AS',       arab: 'عِيسَى',        usia: '33',   lokasi: 'Palestina',          color: '#0D9488', hasStory: false },
  { id: 24, name: 'Muhammad', fullName: 'Nabi Muhammad SAW', arab: 'مُحَمَّدٍ',     usia: '63',   lokasi: 'Mekah & Madinah',    color: '#1E3A8A', hasStory: false },
];

export default function NabiPage() {
  const navigate = useNavigate();
  const available = NABI_LIST.filter(n => n.hasStory).length;

  return (
    <div className="min-h-screen bg-[#F4F6FC] pb-28 animate-fade-in">

      {/* Header */}
      <header className="relative overflow-hidden px-4 pt-14 pb-6"
        style={{ background: HEADER_GRADIENT }}>
        <div className="absolute top-0 right-0 w-56 h-56 rounded-full pointer-events-none"
          style={{ background:'radial-gradient(circle,rgba(245,158,11,0.2) 0%,transparent 70%)', transform:'translate(30%,-30%)' }} />

        <div className="relative flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white active:scale-90 transition-all"
            style={{ background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-white font-bold text-xl leading-tight">Kisah Para Nabi</h1>
            <p className="text-blue-300 text-xs mt-0.5">{available} kisah tersedia dari 25 nabi</p>
          </div>
        </div>

        {/* Banner info */}
        <div className="rounded-2xl px-4 py-3 flex items-center gap-3"
          style={{ background:'rgba(255,255,255,0.09)', border:'1px solid rgba(255,255,255,0.14)' }}>
          <BookOpen className="w-5 h-5 text-amber-300 flex-shrink-0" />
          <p className="text-blue-200 text-xs leading-relaxed">
            Kisah para nabi dalam format komik interaktif. Lebih banyak kisah segera hadir!
          </p>
        </div>
      </header>

      {/* Grid nabi */}
      <div className="px-4 pt-4 grid grid-cols-2 gap-3">
        {NABI_LIST.map((nabi, i) => (
          <NabiCard key={nabi.id} nabi={nabi} index={i} />
        ))}
      </div>

      <BottomNav />
    </div>
  );
}

function NabiCard({ nabi, index }) {
  const delay = Math.min(index * 40, 500);

  const card = (
    <div
      className="bg-white rounded-2xl overflow-hidden animate-slide-up"
      style={{
        boxShadow: nabi.hasStory ? `0 4px 16px ${nabi.color}22` : '0 2px 8px rgba(0,0,0,0.05)',
        border: nabi.hasStory ? `1.5px solid ${nabi.color}33` : '1px solid rgba(0,0,0,0.06)',
        animationDelay: `${delay}ms`,
        opacity: nabi.hasStory ? 1 : 0.75,
      }}
    >
      {/* Color bar top */}
      <div className="h-1.5 w-full" style={{ background: nabi.color }} />

      <div className="p-4">
        {/* Nomor + lock badge */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-bold text-gray-300">#{nabi.id + 1}</span>
          {nabi.hasStory ? (
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white"
              style={{ background: nabi.color }}>
              BACA
            </span>
          ) : (
            <Lock className="w-3 h-3 text-gray-300" />
          )}
        </div>

        {/* Arabic name — besar dan bold */}
        <p className="font-arabic text-2xl font-bold text-center leading-loose mb-1"
          style={{ color: nabi.color }} dir="rtl" lang="ar">
          {nabi.arab}
        </p>

        {/* Indonesian name */}
        <p className="text-gray-900 font-bold text-xs text-center leading-tight">{nabi.fullName}</p>

        {/* Info chips */}
        <div className="flex gap-1.5 mt-2.5 justify-center flex-wrap">
          <span className="text-[9px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
            {nabi.usia} thn
          </span>
          <span className="text-[9px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full truncate max-w-[80px]">
            {nabi.lokasi.split('&')[0].trim()}
          </span>
        </div>
      </div>
    </div>
  );

  if (!nabi.hasStory) return card;

  return (
    <Link to={`/kisah/${nabi.id}`} className="block active:scale-[0.97] transition-transform">
      {card}
    </Link>
  );
}
