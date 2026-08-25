'use client';

import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';

interface AiRecommendationCardProps {
  data: {
    title: string;
    badges: string[];
    key_insight: string;
    bottleneck_risk: string;
    recommendation: string;
    link_text: string;
  };
}

export function AiRecommendationCard({ data }: AiRecommendationCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        {/* Card Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-brand-600 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>AI Analyst Recommendation</span>
          </div>
          <div className="flex items-center gap-2">
            {data.badges.map((b, i) => (
              <span
                key={i}
                className="text-[10px] font-semibold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-100"
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 mb-3">{data.title}</h3>

        {/* Insight Bullets */}
        <div className="space-y-2 text-xs text-slate-600 mb-4 leading-relaxed">
          <p>
            <strong className="text-slate-800">• Key Insight:</strong> {data.key_insight}
          </p>
          <p>
            <strong className="text-slate-800">• Bottleneck Risk:</strong> {data.bottleneck_risk}
          </p>
        </div>

        {/* Callout Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 mb-4">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
            RECOMMENDATION
          </div>
          <p className="text-xs text-slate-800 font-medium leading-normal">
            {data.recommendation}
          </p>
        </div>
      </div>

      {/* Footer Link */}
      <div>
        <Link
          href="/ai-analyst"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-all"
        >
          <span>{data.link_text || 'View supporting data ->'}</span>
        </Link>
      </div>
    </div>
  );
}
