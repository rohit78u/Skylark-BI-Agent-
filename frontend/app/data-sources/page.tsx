'use client';

import { Database, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export default function DataSourcesPage() {
  const sources = [
    {
      name: 'Monday.com Deals Board',
      type: 'GraphQL API / Excel Reference',
      status: 'Connected (Live)',
      records: '346 records normalized',
      health: '94% Completeness',
      healthType: 'good',
    },
    {
      name: 'Monday.com Work Order Tracker',
      type: 'GraphQL API / Excel Reference',
      status: 'Connected (Live)',
      records: '176 work orders normalized',
      health: '84% Completeness (7 missing dates)',
      healthType: 'warning',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Data Sources & Health</h2>
        <p className="text-xs text-slate-500 mt-1">
          Connected boards, data normalization status, and hygiene warnings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sources.map((src, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                <Database className="w-4 h-4 text-brand-600" />
                <span>{src.name}</span>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                {src.status}
              </span>
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <p>Type: <span className="font-medium text-slate-700">{src.type}</span></p>
              <p>Count: <span className="font-medium text-slate-700">{src.records}</span></p>
            </div>

            <div className={`p-3 rounded-lg border text-xs font-medium ${
              src.healthType === 'good'
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800'
                : 'bg-amber-50/60 border-amber-200 text-amber-900'
            }`}>
              <div className="flex items-center gap-1.5 font-bold mb-0.5">
                {src.healthType === 'good' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                )}
                <span>{src.health}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
