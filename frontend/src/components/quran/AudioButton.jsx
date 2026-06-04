import { Play, Pause, Loader2, VolumeX } from 'lucide-react';
import { cn } from '@/utils/cn';

export function AudioButton({ isPlaying, isLoading, hasAudio = true, onClick }) {
  if (!hasAudio) {
    return (
      <button
        disabled
        className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center
                   text-gray-300 cursor-not-allowed"
        aria-label="Audio tidak tersedia"
      >
        <VolumeX className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      aria-label={isPlaying ? 'Pause audio' : 'Play audio ayat'}
      className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center',
        'transition-all duration-200 active:scale-90',
        isPlaying
          ? 'bg-primary-600 text-white shadow-md shadow-blue-200'
          : 'bg-gray-100 text-gray-500 hover:bg-primary-50 hover:text-primary-600'
      )}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isPlaying ? (
        <Pause className="w-4 h-4" fill="currentColor" />
      ) : (
        <Play className="w-4 h-4 fill-current ml-0.5" />
      )}
    </button>
  );
}
