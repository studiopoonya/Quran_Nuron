import { cn } from '@/utils/cn';

function Skeleton({ className }) {
  return (
    <div className={cn('animate-pulse bg-gray-200 rounded-lg', className)} />
  );
}

export function SurahDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-primary-900 px-4 py-5">
        <div className="flex items-center gap-4 mb-5">
          <Skeleton className="w-9 h-9 rounded-full bg-blue-700" />
          <Skeleton className="h-5 w-40 bg-blue-700" />
          <div className="ml-auto">
            <Skeleton className="w-9 h-9 rounded-full bg-blue-700" />
          </div>
        </div>
        <div className="bg-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <Skeleton className="h-3 w-20 bg-blue-700" />
              <Skeleton className="h-7 w-36 bg-blue-700" />
              <Skeleton className="h-4 w-24 bg-blue-700" />
            </div>
            <Skeleton className="h-10 w-28 bg-blue-700" />
          </div>
          <div className="flex gap-4 mt-4 pt-4 border-t border-white/20">
            <Skeleton className="h-4 w-16 bg-blue-700" />
            <Skeleton className="h-4 w-20 bg-blue-700" />
            <Skeleton className="h-4 w-14 bg-blue-700" />
          </div>
        </div>
      </div>

      {/* Ayah cards */}
      <div className="px-4 mt-4 space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="w-9 h-9 rounded-full" />
              <div className="flex gap-2">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="w-8 h-8 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-3/4 ml-auto" />
            <div className="border-t pt-3 space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function QuranPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-primary-900 px-4 py-6">
        <Skeleton className="h-7 w-48 bg-blue-700 mb-1" />
        <Skeleton className="h-4 w-32 bg-blue-700" />
        <Skeleton className="h-11 w-full bg-blue-700 rounded-xl mt-4" />
      </div>
      <div className="px-4 mt-4 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm">
            <Skeleton className="w-11 h-11 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-7 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
