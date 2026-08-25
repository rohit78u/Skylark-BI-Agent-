'use client';

import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { KpiMetric } from '@/lib/types';

interface KpiCardProps {
  metric: KpiMetric;
}

export function KpiCard({ metric }: KpiCardProps) {
  const { title, value, badge, badge_type, sparkline } = metric;

  const chartData = sparkline.map((val, idx) => ({ i: idx, val }));

  let badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  let strokeColor = '#10B981';
  let gradientId = 'gradGreen';
  let stopColor = '#10B981';

  if (badge_type === 'warning') {
    badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
    strokeColor = '#F59E0B';
    gradientId = 'gradAmber';
    stopColor = '#F59E0B';
  } else if (badge_type === 'negative') {
    badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
    strokeColor = '#F43F5E';
    gradientId = 'gradRose';
    stopColor = '#F43F5E';
  } else if (badge_type === 'neutral') {
    badgeStyle = 'bg-slate-100 text-slate-600 border-slate-200';
    strokeColor = '#94A3B8';
    gradientId = 'gradSlate';
    stopColor = '#94A3B8';
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between h-32 hover:shadow-md hover:border-slate-300 transition-all duration-300">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 tracking-wide">{title}</span>
        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
          {badge}
        </span>
      </div>

      <div className="flex items-end justify-between mt-2">
        <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>

        {/* Recharts Optimized Gradient Area Chart */}
        <div className="w-24 h-10 -mb-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={stopColor} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={stopColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                        {payload[0].value}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="val"
                stroke={strokeColor}
                strokeWidth={2.2}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 3, fill: strokeColor }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
