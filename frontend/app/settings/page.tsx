'use client';

import { Sliders, Key, ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Platform Settings</h2>
        <p className="text-xs text-slate-500 mt-1">
          Configure Monday.com GraphQL API keys, Gemini model credentials, and analytics thresholds.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs text-slate-700">
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Key className="w-4 h-4 text-brand-600" />
            API Credentials
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Gemini API Key</label>
              <input
                type="password"
                value="••••••••••••••••••••••••••••••••"
                readOnly
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Monday.com API Key</label>
              <input
                type="password"
                value="••••••••••••••••••••••••••••••••"
                readOnly
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-500"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Deterministic Engine Compliance
          </h3>
          <p className="text-slate-500 leading-relaxed">
            All calculations (Pipeline values, Weighted Revenue, Receivables, Win Rates) are computed by Python Pandas. Gemini API is restricted from modifying or inventing numerical metrics.
          </p>
        </div>
      </div>
    </div>
  );
}
