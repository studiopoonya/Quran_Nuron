import { Bookmark } from 'lucide-react';
import { cn } from '@/utils/cn';

export function BookmarkButton({ isBookmarked, onClick, disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={isBookmarked ? 'Hapus bookmark' : 'Tambah bookmark'}
      className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center',
        'transition-all duration-200 active:scale-90 disabled:opacity-50',
        isBookmarked
          ? 'bg-primary-100 text-primary-700'
          : 'bg-gray-100 text-gray-400 hover:bg-primary-50 hover:text-primary-500'
      )}
    >
      <Bookmark
        className="w-4 h-4"
        fill={isBookmarked ? 'currentColor' : 'none'}
      />
    </button>
  );
}
