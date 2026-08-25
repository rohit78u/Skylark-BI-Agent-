'use client';

export function LoadingSkeleton() {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      {/* KPI Cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl h-32 p-5" />
        ))}
      </div>

      {/* Middle row skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl h-64 p-6" />
        <div className="bg-white border border-slate-200 rounded-xl h-64 p-6" />
      </div>

      {/* Bottom row skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl h-56 p-5" />
        <div className="bg-white border border-slate-200 rounded-xl h-56 p-5" />
      </div>
    </div>
  );
}
