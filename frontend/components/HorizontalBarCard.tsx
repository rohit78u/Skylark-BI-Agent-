'use client';

interface BarItem {
  label: string;
  value: string;
  raw_value: number;
  count?: number;
  color?: string;
}

interface HorizontalBarCardProps {
  title: string;
  items: BarItem[];
  defaultBarColor?: 'purple' | 'emerald' | 'mixed';
}

export function HorizontalBarCard({ title, items, defaultBarColor = 'purple' }: HorizontalBarCardProps) {
  const maxRaw = Math.max(...items.map((i) => i.raw_value || 1), 1);

  const getGradientClass = (item: BarItem, idx: number) => {
    if (item.color === 'blue') return 'bg-gradient-to-r from-indigo-500 to-brand-600';
    if (item.color === 'orange') return 'bg-gradient-to-r from-amber-400 to-amber-500';
    if (item.color === 'red') return 'bg-gradient-to-r from-rose-500 to-red-600';

    if (defaultBarColor === 'emerald') return 'bg-gradient-to-r from-emerald-400 to-teal-600';
    if (defaultBarColor === 'purple') return 'bg-gradient-to-r from-indigo-500 to-brand-600';

    // mixed
    const gradients = [
      'bg-gradient-to-r from-indigo-500 to-brand-600',
      'bg-gradient-to-r from-emerald-400 to-teal-600',
      'bg-gradient-to-r from-amber-400 to-amber-500',
      'bg-gradient-to-r from-rose-500 to-red-600',
    ];
    return gradients[idx % gradients.length];
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between h-full hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Metric Breakdown</span>
      </div>

      <div className="space-y-3.5 flex-1 justify-center flex flex-col">
        {items.map((item, idx) => {
          const percentage = Math.min(100, Math.max(10, (item.raw_value / maxRaw) * 100));
          const gradientClass = getGradientClass(item, idx);

          return (
            <div key={idx} className="group flex items-center justify-between gap-4">
              <div className="w-1/3 text-xs font-medium text-slate-600 truncate group-hover:text-slate-900 transition-colors">
                {item.label}
              </div>

              <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out shadow-2xs ${gradientClass}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="w-20 text-right text-xs font-bold text-slate-900 flex items-center justify-end gap-1">
                <span>{item.value}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
