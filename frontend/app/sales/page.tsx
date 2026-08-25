'use client';

import { useEffect, useState } from 'react';
import { fetchSalesDashboard } from '@/lib/api';
import { SalesDashboardResponse } from '@/lib/types';
import { KpiCard } from '@/components/KpiCard';
import { TopOpportunitiesTable } from '@/components/TopOpportunitiesTable';
import { HorizontalBarCard } from '@/components/HorizontalBarCard';
import { RecentWonDeals } from '@/components/RecentWonDeals';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ErrorState } from '@/components/ErrorState';

export default function SalesPage() {
  const [data, setData] = useState<SalesDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchSalesDashboard();
      setData(res);
    } catch (err: any) {
      console.error('Error fetching sales dashboard:', err);
      setError(err.message || 'Failed to connect to backend server');
    } flex: {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <LoadingSkeleton />;
  if (error || !data) return <ErrorState message={error || 'No data available'} onRetry={loadData} />;

  const stageBarItems = data.pipeline_by_stage.map((s) => ({
    label: s.stage.replace(/^[A-Z]\.\s*/, ''),
    value: s.value_fmt,
    raw_value: s.value,
    count: s.count,
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sales Overview</h2>
        <p className="text-xs text-slate-500 mt-1">
          Pipeline performance and revenue tracking today.
        </p>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.values(data.kpis).map((metric, idx) => (
          <KpiCard key={idx} metric={metric} />
        ))}
      </div>

      {/* Middle Row: Top Opportunities & Pipeline by Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TopOpportunitiesTable opportunities={data.top_opportunities} />
        </div>
        <div>
          <HorizontalBarCard title="Pipeline by Stage" items={stageBarItems} defaultBarColor="purple" />
        </div>
      </div>

      {/* Bottom Row: Recent Won Deals */}
      <RecentWonDeals deals={data.recent_won_deals} />
    </div>
  );
}
