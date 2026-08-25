'use client';

import { useEffect, useState } from 'react';
import { fetchLeadershipUpdate } from '@/lib/api';
import { LeadershipUpdateResponse } from '@/lib/types';
import { FileText, Download, Sparkles, AlertTriangle } from 'lucide-react';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ErrorState } from '@/components/ErrorState';

export default function LeadershipUpdatePage() {
  const [report, setReport] = useState<LeadershipUpdateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchLeadershipUpdate('Q1 2026');
      setReport(res);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate leadership report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  if (loading) return <LoadingSkeleton />;
  if (error || !report) return <ErrorState message={error || 'No report generated'} onRetry={loadReport} />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-brand-600 font-bold text-xs uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>AI Executive Briefing</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{report.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{report.date} • Prepared for Founder & Leadership</p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-all shadow-xs cursor-pointer w-fit"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export PDF / Print</span>
        </button>
      </div>

      {/* Main Report Container */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-6 text-slate-900">
        {/* Executive Summary */}
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Executive Summary</h3>
          <p className="text-sm font-medium text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
            {report.executive_summary}
          </p>
        </div>

        {/* Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-brand-700 uppercase tracking-wider">Sales Commercials</h4>
            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
              {report.sales_highlights.map((h, i) => (
                <li key={i}>• {h}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Operations Execution</h4>
            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
              {report.operations_highlights.map((h, i) => (
                <li key={i}>• {h}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider">Financial Overview</h4>
            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
              {report.financial_overview.map((h, i) => (
                <li key={i}>• {h}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 my-4" />

        {/* Risks & Strategic Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4">
            <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Critical Operational Risks</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-rose-900 font-medium">
              {report.critical_risks.map((r, i) => (
                <li key={i}>• {r}</li>
              ))}
            </ul>
          </div>

          <div className="bg-brand-50/70 border border-brand-200 rounded-xl p-4">
            <h4 className="text-xs font-bold text-brand-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>Strategic Action Plan</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-brand-900 font-medium">
              {report.strategic_recommendations.map((rec, i) => (
                <li key={i}>• {rec}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Data Health Footer Note */}
        <div className="text-[11px] text-slate-400 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span>{report.data_health_note}</span>
          <span>Verified by Python Pandas Analytics</span>
        </div>
      </div>
    </div>
  );
}
