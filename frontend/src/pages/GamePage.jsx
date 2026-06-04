import { Link } from 'react-router-dom';
import { ChevronRight, Headphones, BookOpenText, Trophy } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';

const HEADER_GRADIENT = 'linear-gradient(145deg,#0F172A 0%,#1E3A8A 50%,#2456B8 100%)';

const GAMES = [
  {
    to:       '/game/tebak-ayat',
    icon:     Headphones,
    title:    'Tebak Ayat',
    arabic:   'خَمِّنِ الْآيَةَ',
    desc:     'Dengarkan audio tilawah, lalu tebak nama surah dan nomor ayatnya yang tepat!',
    tag:      'Audio',
    iconBg:   'linear-gradient(135deg,#1E3A8A,#3B82F6)',
    shadow:   '0 4px 14px rgba(30,58,138,0.35)',
    tagBg:    '#EFF6FF',
    tagColor: '#1D4ED8',
  },
  {
    to:       '/game/sambung-ayat',
    icon:     BookOpenText,
    title:    'Sambung Ayat',
    arabic:   'أَكْمِلِ الْآيَةَ',
    desc:     'Baca ayat yang tampil, lalu pilih lanjutan ayat berikutnya yang benar!',
    tag:      'Membaca',
    iconBg:   'linear-gradient(135deg,#059669,#047857)',
    shadow:   '0 4px 14px rgba(5,150,105,0.35)',
    tagBg:    '#ECFDF5',
    tagColor: '#047857',
  },
];

export default function GamePage() {
  return (
    <div className="min-h-screen bg-[#F4F6FC] pb-28 md:pb-8 animate-fade-in">

      {/* Header */}
      <header className="relative overflow-hidden px-4 pt-14 pb-6"
        style={{ background: HEADER_GRADIENT }}>
        <div className="absolute top-0 right-0 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle,rgba(96,165,250,0.2) 0%,transparent 70%)', transform: 'translate(30%,-30%)' }} />

        <div className="relative">
          <div className="mb-5 text-center">
            <h1 className="text-white font-bold text-xl leading-tight">Game Islami</h1>
            <p className="text-blue-300 text-xs mt-0.5">Uji pengetahuan Al-Quranmu</p>
          </div>

          {/* Ayat banner */}
          <div className="rounded-2xl px-5 py-4 text-center"
            style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.14)' }}>
            <p className="font-arabic text-white text-2xl leading-loose" dir="rtl" lang="ar">
              وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
            </p>
            <p className="text-blue-300 text-xs mt-1 italic">
              &ldquo;Dan bacalah Al-Qur&rsquo;an dengan tartil.&rdquo;
            </p>
            <p className="text-blue-400/70 text-[10px] mt-0.5 font-semibold uppercase tracking-wider">
              QS. Al-Muzzammil: 4
            </p>
          </div>
        </div>
      </header>

      <main className="px-4 mt-4 space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-0.5 mb-3">
          Pilih Game
        </p>

        {GAMES.map(({ to, icon: Icon, title, arabic, desc, tag, iconBg, shadow, tagBg, tagColor }, i) => (
          <Link key={to} to={to}
            className="flex items-center gap-4 bg-white rounded-2xl p-5 active:scale-[0.98] transition-all animate-slide-up"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.05)', animationDelay: `${150 + i * 100}ms` }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: iconBg, boxShadow: shadow }}>
              <Icon className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-gray-900 font-bold text-base">{title}</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  style={{ background: tagBg, color: tagColor }}>
                  {tag}
                </span>
              </div>
              <p className="font-arabic text-gray-400 text-base mb-1 leading-loose" dir="rtl" lang="ar">
                {arabic}
              </p>
              <p className="text-gray-400 text-xs leading-relaxed">{desc}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-200 flex-shrink-0" />
          </Link>
        ))}

        {/* Tips card */}
        <div className="rounded-2xl p-4 flex items-center gap-4"
          style={{ background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
          <div className="w-10 h-10 rounded-xl bg-primary-900 flex items-center justify-center flex-shrink-0">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-primary-900 font-semibold text-sm">Tingkatkan Hafalanmu</p>
            <p className="text-primary-600 text-xs mt-0.5 leading-relaxed">
              Main setiap hari untuk memperkuat ingatan ayat Al-Quran
            </p>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
