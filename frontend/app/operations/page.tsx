'use client';

import { useEffect, useState } from 'react';
import { fetchOperationsDashboard } from '@/lib/api';
import { OperationsDashboardResponse } from '@/lib/types';
import { KpiCard } from '@/components/KpiCard';
import { HorizontalBarCard } from '@/components/HorizontalBarCard';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ErrorState } from '@/components/ErrorState';
import { AlertCircle } from 'lucide-react';

export default function OperationsPage() {
  const [data, setData] = useState<OperationsDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchOperationsDashboard();
      setData(res);
    } catch (err: any) {
      console.error('Error fetching ops dashboard:', err);
      setError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <LoadingSkeleton />;
  if (error || !data) return <ErrorState message={error || 'No data available'} onRetry={loadData} />;

  const statusItems = data.execution_status_breakdown.map((s) => ({
    label: s.status,
    value: `${s.count} Orders`,
    raw_value: s.count,
  }));

  const sectorItems = data.work_orders_by_sector.map((s) => ({
    label: s.sector,
    value: `${s.count} WOs (${s.value_fmt})`,
    raw_value: s.count,
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Operations Tracking</h2>
        <p className="text-xs text-slate-500 mt-1">
          Work order execution, project delays, and sector operational workload.
        </p>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.values(data.kpis).map((metric, idx) => (
          <KpiCard key={idx} metric={metric} />
        ))}
      </div>

      {/* Middle Row: Execution Status & Sector Workload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <HorizontalBarCard title="Execution Status Breakdown" items={statusItems} defaultBarColor="mixed" />
        <HorizontalBarCard title="Work Orders by Sector" items={sectorItems} defaultBarColor="emerald" />
      </div>

      {/* Delayed Projects Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center gap-2 text-rose-600 font-bold text-sm mb-4">
          <AlertCircle className="w-4 h-4" />
          <span>Delayed & Stalled Projects Requiring Attention</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pr-4 font-semibold">Deal Name</th>
                <th className="pb-3 px-4 font-semibold">Customer Code</th>
                <th className="pb-3 px-4 font-semibold">Sector</th>
                <th className="pb-3 px-4 font-semibold">Execution Status</th>
                <th className="pb-3 pl-4 text-right font-semibold">WO Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {data.delayed_projects.map((proj, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 pr-4 font-bold text-slate-900">{proj.deal_name}</td>
                  <td className="py-3 px-4 text-slate-500 font-medium">{proj.customer_code}</td>
                  <td className="py-3 px-4 text-slate-600">{proj.sector}</td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                      {proj.status}
                    </span>
                  </td>
                  <td className="py-3 pl-4 text-right font-bold text-slate-900">{proj.value_fmt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
