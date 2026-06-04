import { Link, useNavigate } from 'react-router-dom';
import { Heart, Sparkles, ChevronRight } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';

const HEADER_GRADIENT = 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)';

const CHOICES = [
  {
    to:      '/doa/list',
    icon:    Heart,
    label:   'Doa Harian',
    arab:    'الدُّعَاء',
    desc:    'Kumpulan doa sehari-hari dari sumber terpercaya',
    iconBg:  'linear-gradient(135deg,#7C3AED,#6D28D9)',
    shadow:  '0 8px 24px rgba(124,58,237,0.35)',
    count:   '227+ Doa',
  },
  {
    to:      '/dzikir',
    icon:    Sparkles,
    label:   'Dzikir & Tasbih',
    arab:    'الذِّكْر',
    desc:    'Counter dzikir harian dengan penghitung otomatis',
    iconBg:  'linear-gradient(135deg,#0D9488,#047857)',
    shadow:  '0 8px 24px rgba(13,148,136,0.35)',
    count:   '6 Dzikir',
  },
];

export default function DoaLandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F4F6FC] pb-28 animate-fade-in">

      {/* Header */}
      <header className="relative overflow-hidden px-4 pt-14 pb-8"
        style={{ background: HEADER_GRADIENT }}>
        <div className="absolute top-0 right-0 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle,rgba(167,139,250,0.25) 0%,transparent 70%)', transform: 'translate(30%,-30%)' }} />

        <div className="relative text-center">
          <p className="text-blue-300 text-xs font-bold uppercase tracking-widest mb-3">Ibadah Harian</p>
          <h1 className="text-white text-2xl font-bold leading-tight">Doa & Dzikir</h1>
          <p className="font-arabic text-white/30 text-4xl mt-2 leading-loose" dir="rtl" lang="ar">
            الدُّعَاء وَالذِّكْر
          </p>
          <p className="text-blue-300 text-sm mt-2">Pilih menu yang ingin kamu buka</p>
        </div>
      </header>

      {/* Choice cards */}
      <div className="px-4 mt-6 space-y-4">
        {CHOICES.map(({ to, icon: Icon, label, arab, desc, iconBg, shadow, count }, i) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-5 bg-white rounded-3xl p-5 active:scale-[0.98] transition-all animate-slide-up"
            style={{
              boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
              border: '1px solid rgba(0,0,0,0.05)',
              animationDelay: `${100 + i * 100}ms`,
            }}
          >
            {/* Icon */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: iconBg, boxShadow: shadow }}
            >
              <Icon className="w-8 h-8 text-white" strokeWidth={1.75} />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-gray-900 font-bold text-base">{label}</p>
                <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                  {count}
                </span>
              </div>
              <p className="font-arabic text-gray-400 text-lg leading-none mb-1" dir="rtl" lang="ar">
                {arab}
              </p>
              <p className="text-gray-400 text-xs leading-snug">{desc}</p>
            </div>

            <ChevronRight className="w-5 h-5 text-gray-200 flex-shrink-0" />
          </Link>
        ))}

      </div>

      <BottomNav />
    </div>
  );
}
