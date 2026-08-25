'use client';

import { useEffect, useState } from 'react';
import { fetchFinancialDashboard } from '@/lib/api';
import { FinancialDashboardResponse } from '@/lib/types';
import { KpiCard } from '@/components/KpiCard';
import { HorizontalBarCard } from '@/components/HorizontalBarCard';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ErrorState } from '@/components/ErrorState';

export default function FinancePage() {
  const [data, setData] = useState<FinancialDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchFinancialDashboard();
      setData(res);
    } catch (err: any) {
      console.error('Error fetching financial dashboard:', err);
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

  const billingItems = data.billing_status_breakdown.map((b) => ({
    label: b.status,
    value: `${b.value_fmt} (${b.count} WOs)`,
    raw_value: b.value,
  }));

  const recItems = data.receivables_by_sector.map((r) => ({
    label: r.sector,
    value: r.receivables_fmt,
    raw_value: r.receivables,
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Finance & Receivables</h2>
        <p className="text-xs text-slate-500 mt-1">
          Billed value, collected cash, unbilled amounts, and overdue receivables tracking.
        </p>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.values(data.kpis).map((metric, idx) => (
          <KpiCard key={idx} metric={metric} />
        ))}
      </div>

      {/* Grid: Billing Status & Receivables by Sector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <HorizontalBarCard title="Billing Status Breakdown" items={billingItems} defaultBarColor="purple" />
        <HorizontalBarCard title="Receivables by Sector" items={recItems} defaultBarColor="mixed" />
      </div>
    </div>
  );
}
