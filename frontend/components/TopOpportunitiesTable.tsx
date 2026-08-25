'use client';

interface Opportunity {
  deal_name: string;
  client_code: string;
  sector: string;
  stage: string;
  value: number;
  value_fmt: string;
}

interface TopOpportunitiesTableProps {
  opportunities: Opportunity[];
}

export function TopOpportunitiesTable({ opportunities }: TopOpportunitiesTableProps) {
  const getStageBadge = (stage: string) => {
    const st = stage.toLowerCase();
    if (st.includes('proposal')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (st.includes('negotiation') || st.includes('feasibility')) return 'bg-amber-50 text-amber-700 border-amber-200';
    if (st.includes('won')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (st.includes('lead')) return 'bg-sky-50 text-sky-700 border-sky-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <h3 className="text-sm font-bold text-slate-900 mb-4">Top Opportunities</h3>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="pb-3 pr-4 font-semibold">Deal Name & Company</th>
              <th className="pb-3 px-4 font-semibold">Sector</th>
              <th className="pb-3 px-4 font-semibold">Stage</th>
              <th className="pb-3 pl-4 text-right font-semibold">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {opportunities.map((opp, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3.5 pr-4">
                  <div className="font-bold text-slate-900">{opp.deal_name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{opp.client_code}</div>
                </td>
                <td className="py-3.5 px-4 text-slate-600 font-medium">{opp.sector}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded border ${getStageBadge(
                      opp.stage
                    )}`}
                  >
                    {opp.stage.replace(/^[A-Z]\.\s*/, '')}
                  </span>
                </td>
                <td className="py-3.5 pl-4 text-right font-bold text-slate-900">{opp.value_fmt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
