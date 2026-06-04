import { memo } from 'react';
import { BookmarkButton } from './BookmarkButton';
import { AudioButton } from './AudioButton';

export const AyahCard = memo(function AyahCard({
  ayah,
  isBookmarked,
  onBookmarkToggle,
  isPlaying,
  isAudioLoading,
  onPlayToggle,
}) {
  const hasAudio = !!(ayah.audio?.['05'] || ayah.audio?.['01']);

  return (
    <article
      id={`ayah-${ayah.nomor_ayat}`}
      className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100
                 animate-fade-in hover:shadow-md transition-shadow duration-200"
    >
      {/* Header: nomor ayat + tombol aksi */}
      <div className="flex items-center justify-between mb-4">
        <div className="w-9 h-9 rounded-full bg-primary-900 flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">{ayah.nomor_ayat}</span>
        </div>

        <div className="flex items-center gap-2">
          <AudioButton
            isPlaying={isPlaying}
            isLoading={isAudioLoading}
            hasAudio={hasAudio}
            onClick={() => onPlayToggle(ayah)}
          />
          <BookmarkButton
            isBookmarked={isBookmarked}
            onClick={() => onBookmarkToggle(ayah.id)}
          />
        </div>
      </div>

      {/* Teks Arab -- Uthmani script, kanan ke kiri */}
      <p
        className="font-arabic text-right text-2xl leading-[3] text-gray-900 mb-4"
        dir="rtl"
        lang="ar"
      >
        {ayah.teks_arab}
      </p>

      {/* Teks Latin & Terjemah */}
      <div className="border-t border-gray-100 pt-3 space-y-1.5">
        {ayah.teks_latin && (
          <p className="text-primary-700 text-sm italic leading-relaxed">
            {ayah.teks_latin}
          </p>
        )}
        <p className="text-gray-600 text-sm leading-relaxed">
          {ayah.teks_indonesia}
        </p>
      </div>
    </article>
  );
});
