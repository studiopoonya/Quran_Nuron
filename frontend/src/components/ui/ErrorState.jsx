import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';

export function ErrorState({ message, onRetry, fullScreen = true }) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-6 text-center
        ${fullScreen ? 'min-h-[70vh]' : 'py-12'}`}
    >
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
        {message?.includes('jaringan') || message?.includes('Network') ? (
          <WifiOff className="w-8 h-8 text-red-500" />
        ) : (
          <AlertCircle className="w-8 h-8 text-red-500" />
        )}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Terjadi Kesalahan
      </h3>
      <p className="text-gray-500 text-sm mb-6 max-w-xs leading-relaxed">
        {message || 'Gagal memuat data. Silakan coba lagi.'}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-900 text-white
                     rounded-xl font-medium text-sm hover:bg-primary-700
                     active:scale-95 transition-all duration-150"
        >
          <RefreshCw className="w-4 h-4" />
          Coba Lagi
        </button>
      )}
    </div>
  );
}
