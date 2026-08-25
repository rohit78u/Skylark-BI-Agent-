'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

interface DataHealthCardProps {
  data: {
    title: string;
    subtitle: string;
    impact_callout: string;
    link_text: string;
  };
}

export function DataHealthCard({ data }: DataHealthCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center gap-2 text-amber-600 font-bold text-sm mb-4">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>Data Health Check</span>
        </div>

        {/* Title & Subtitle */}
        <h3 className="text-base font-bold text-slate-900 mb-1.5">{data.title}</h3>
        <p className="text-xs text-slate-500 leading-relaxed mb-4">{data.subtitle}</p>

        {/* Yellow Callout Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 mb-4">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 mb-1">
            FORECASTING IMPACT
          </div>
          <p className="text-xs text-amber-900 font-medium leading-normal">
            {data.impact_callout}
          </p>
        </div>
      </div>

      {/* Footer Link */}
      <div>
        <Link
          href="/data-sources"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-all"
        >
          <span>{data.link_text || 'Review data ->'}</span>
        </Link>
      </div>
    </div>
  );
}
