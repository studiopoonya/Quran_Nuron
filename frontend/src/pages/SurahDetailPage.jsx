import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Share2,
  BookOpen, MapPin, Hash,
} from 'lucide-react';
import { AyahCard } from '@/components/quran/AyahCard';
import { SurahDetailSkeleton } from '@/components/ui/SkeletonLoader';
import { ErrorState } from '@/components/ui/ErrorState';
import { BottomNav } from '@/components/layout/BottomNav';
import {
  fetchSurahDetail,
  toggleBookmark,
  getUserBookmarks,
} from '@/api/surahApi';
import { cn } from '@/utils/cn';

const BISMILLAH = '\u0628\u0650\u0633\u0652\u0645\u0650 \u0627\u0644\u0644\u0651\u064e\u0647\u0650 \u0627\u0644\u0631\u0651\u064e\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0627\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650';

const JUZ_MAP = {
  1:1,2:1,3:3,4:3,5:4,6:5,7:7,8:9,9:10,10:11,11:12,12:12,13:13,
  14:13,15:14,16:14,17:15,18:15,19:16,20:16,21:17,22:17,23:18,24:18,
  25:19,26:19,27:20,28:20,29:21,30:21,31:21,32:21,33:22,34:22,35:22,
  36:23,37:23,38:23,39:24,40:24,41:24,42:25,43:25,44:25,45:25,46:26,
  47:26,48:26,49:26,50:26,51:27,52:27,53:27,54:27,55:27,56:27,57:27,
  58:28,59:28,60:28,61:28,62:28,63:28,64:28,65:28,66:28,67:29,68:29,
  69:29,70:29,71:29,72:29,73:29,74:29,75:29,76:29,77:29,78:30,79:30,
  80:30,81:30,82:30,83:30,84:30,85:30,86:30,87:30,88:30,89:30,90:30,
  91:30,92:30,93:30,94:30,95:30,96:30,97:30,98:30,99:30,100:30,
  101:30,102:30,103:30,104:30,105:30,106:30,107:30,108:30,109:30,110:30,
  111:30,112:30,113:30,114:30,
};

export default function SurahDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [surah, setSurah]                   = useState(null);
  const [navData, setNavData]               = useState({ prev: null, next: null });
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState(null);
  const [bookmarks, setBookmarks]           = useState(new Set());
  const [playingAyahId, setPlayingAyahId]   = useState(null);
  const [audioLoading, setAudioLoading]     = useState(false);
  const [miniHeaderVisible, setMiniHeaderVisible] = useState(false);

  const audioRef  = useRef(null);
  const heroRef   = useRef(null);

  // â"€â"€ Fetch data â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  const loadSurah = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSurah(null);
    stopAudio();

    try {
      const [surahResult, bookmarkResult] = await Promise.allSettled([
        fetchSurahDetail(id),
        getUserBookmarks(),
      ]);

      if (surahResult.status === 'fulfilled') {
        const s = surahResult.value.data;
        setSurah(s);
        setNavData(surahResult.value.navigation ?? { prev: null, next: null });

        // Simpan last read ke localStorage
        try {
          localStorage.setItem('quran_last_read', JSON.stringify({
            id:        s.id,
            nomor:     s.nomor,
            namaLatin: s.nama_latin,
            nama:      s.nama,
            jumlahAyat: s.jumlah_ayat,
            timestamp: Date.now(),
          }));
        } catch {}
      } else {
        throw surahResult.reason;
      }

      if (bookmarkResult.status === 'fulfilled') {
        setBookmarks(new Set(bookmarkResult.value.map((b) => b.ayah_id)));
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat data surah.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadSurah();
    return () => stopAudio();
  }, [loadSurah]);

  // â"€â"€ Sticky mini-header â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        setMiniHeaderVisible(heroRef.current.getBoundingClientRect().bottom < 60);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // â"€â"€ Audio â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setPlayingAyahId(null);
    setAudioLoading(false);
  }

  const handlePlayToggle = useCallback(async (ayah) => {
    const url = ayah.audio?.['05'] || ayah.audio?.['01'];
    if (!url) return;

    if (playingAyahId === ayah.id) {
      stopAudio();
      return;
    }

    stopAudio();
    setPlayingAyahId(ayah.id);
    setAudioLoading(true);

    const audio = new Audio(url);
    audioRef.current = audio;

    audio.addEventListener('canplaythrough', () => setAudioLoading(false), { once: true });
    audio.addEventListener('ended',  stopAudio, { once: true });
    audio.addEventListener('error',  stopAudio, { once: true });

    try {
      await audio.play();
    } catch {
      stopAudio();
    }
  }, [playingAyahId]);

  // â"€â"€ Bookmark â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  const handleBookmarkToggle = useCallback(async (ayahId) => {
    const wasBookmarked = bookmarks.has(ayahId);
    setBookmarks((prev) => {
      const next = new Set(prev);
      wasBookmarked ? next.delete(ayahId) : next.add(ayahId);
      return next;
    });
    try {
      await toggleBookmark({ ayahId, surahId: surah?.id });
    } catch {
      setBookmarks((prev) => {
        const next = new Set(prev);
        wasBookmarked ? next.add(ayahId) : next.delete(ayahId);
        return next;
      });
    }
  }, [bookmarks, surah]);

  // â"€â"€ Share â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  const handleShare = async () => {
    const data = {
      title: `${surah?.nama_latin} - Al-Quran`,
      text: `Baca Surah ${surah?.nama_latin} (${surah?.arti})`,
      url: window.location.href,
    };
    if (navigator.share) {
      await navigator.share(data).catch(() => {});
    } else {
      await navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  };

  // â"€â"€ Render â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
  if (loading) return <><SurahDetailSkeleton /><BottomNav /></>;
  if (error)   return <><ErrorState message={error} onRetry={loadSurah} /><BottomNav /></>;
  if (!surah)  return null;

  const showBismillah = surah.nomor !== 9 && surah.nomor !== 1;

  return (
    <div className="min-h-screen bg-[#F4F6FC] pb-24 md:pb-8">

      {/* â"€â"€ Mini sticky header â"€â"€ */}
      <div
        className={cn(
          'fixed top-0 left-0 right-0 z-50 bg-primary-900 px-4 py-3',
          'flex items-center gap-3 shadow-lg transition-transform duration-200',
          miniHeaderVisible ? 'translate-y-0' : '-translate-y-full'
        )}
      >
        <button
          onClick={() => navigate(-1)}
          className="text-white/80 hover:text-white"
          aria-label="Kembali"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-white font-semibold text-sm flex-1 truncate">
          {surah.nomor}. {surah.nama_latin}
        </span>
        <button onClick={handleShare} className="text-white/80 hover:text-white">
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* â"€â"€ Header utama â"€â"€ */}
      <header className="bg-primary-900 px-4 pt-5 pb-6" ref={heroRef}>
        <div className="flex items-center justify-between mb-5">
          <button
            onClick={() => navigate(-1)}
            aria-label="Kembali"
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center
                       text-white hover:bg-white/20 active:scale-90 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <p className="text-white/60 text-xs font-semibold uppercase tracking-widest">
            Al-Quran
          </p>

          <button
            onClick={handleShare}
            aria-label="Bagikan"
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center
                       text-white hover:bg-white/20 active:scale-90 transition-all"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Hero card */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest mb-1">
                Surah ke-{surah.nomor}
              </p>
              <h1 className="text-white text-2xl font-bold mb-0.5">
                {surah.nama_latin}
              </h1>
              <p className="text-primary-200 text-sm">{surah.arti}</p>
            </div>
            <p
              className="font-arabic text-white text-3xl leading-tight flex-shrink-0"
              dir="rtl"
              lang="ar"
            >
              {surah.nama}
            </p>
          </div>

          {/* Meta info */}
          <div className="flex items-center gap-5 mt-4 pt-4 border-t border-white/20">
            <div className="flex items-center gap-1.5 text-primary-200 text-xs">
              <Hash className="w-3.5 h-3.5" />
              <span>{surah.jumlah_ayat} Ayat</span>
            </div>
            <div className="flex items-center gap-1.5 text-primary-200 text-xs">
              <MapPin className="w-3.5 h-3.5" />
              <span className="capitalize">{surah.tempat_turun}</span>
            </div>
            <div className="flex items-center gap-1.5 text-primary-200 text-xs">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Juz {JUZ_MAP[surah.nomor] ?? 'â€"'}</span>
            </div>
          </div>
        </div>
      </header>

      {/* â"€â"€ Konten utama â"€â"€ */}
      <main className="px-4 mt-4">

        {/* Bismillah */}
        {showBismillah && (
          <div className="bg-white rounded-2xl px-5 py-4 mb-3 shadow-sm border border-gray-100
                          text-center animate-fade-in">
            <p className="font-arabic text-2xl text-gray-900 leading-loose" dir="rtl" lang="ar">
              {BISMILLAH}
            </p>
          </div>
        )}

        {/* Daftar ayat */}
        <div className="space-y-3">
          {surah.ayat.map((ayah) => (
            <AyahCard
              key={ayah.id}
              ayah={ayah}
              isBookmarked={bookmarks.has(ayah.id)}
              onBookmarkToggle={handleBookmarkToggle}
              isPlaying={playingAyahId === ayah.id}
              isAudioLoading={audioLoading && playingAyahId === ayah.id}
              onPlayToggle={handlePlayToggle}
            />
          ))}
        </div>

        {/* Navigasi antar surah */}
        <nav className="flex items-stretch gap-3 mt-6" aria-label="Navigasi surah">
          {navData.prev ? (
            <Link
              to={`/quran/${navData.prev.id}`}
              className="flex-1 flex items-center gap-3 bg-white rounded-2xl px-4 py-3
                         shadow-sm border border-gray-100 hover:border-primary-200
                         hover:shadow-md transition-all group"
            >
              <ChevronLeft className="w-5 h-5 text-primary-900 flex-shrink-0
                                      group-hover:-translate-x-0.5 transition-transform" />
              <div className="text-left overflow-hidden">
                <p className="text-gray-400 text-xs">Sebelumnya</p>
                <p className="text-gray-900 font-semibold text-sm truncate">
                  {navData.prev.nama_latin}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex-1" />
          )}

          {navData.next ? (
            <Link
              to={`/quran/${navData.next.id}`}
              className="flex-1 flex items-center justify-end gap-3 bg-white rounded-2xl
                         px-4 py-3 shadow-sm border border-gray-100 hover:border-primary-200
                         hover:shadow-md transition-all group"
            >
              <div className="text-right overflow-hidden">
                <p className="text-gray-400 text-xs">Selanjutnya</p>
                <p className="text-gray-900 font-semibold text-sm truncate">
                  {navData.next.nama_latin}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-primary-900 flex-shrink-0
                                       group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ) : (
            <div className="flex-1" />
          )}
        </nav>

        <div className="h-4" />
      </main>

      <BottomNav />
    </div>
  );
}

