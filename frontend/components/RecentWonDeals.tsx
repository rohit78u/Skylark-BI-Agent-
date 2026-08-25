'use client';

interface WonDeal {
  deal_name: string;
  client_code: string;
  sector: string;
  value: number;
  value_fmt: string;
  status: string;
  date: string;
}

interface RecentWonDealsProps {
  deals: WonDeal[];
}

export function RecentWonDeals({ deals }: RecentWonDealsProps) {
  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold text-slate-900 mb-4">Recent Won Deals</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {deals.map((deal, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h4 className="text-xs font-bold text-slate-900 truncate">{deal.deal_name}</h4>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  Closed Won
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">{deal.sector}</p>
            </div>

            <div className="flex items-end justify-between border-t border-slate-100 pt-3 mt-1">
              <div>
                <span className="text-[10px] text-slate-400 font-medium block">Contract Value</span>
                <span className="text-base font-bold text-brand-600">{deal.value_fmt}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">{deal.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
