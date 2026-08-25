'use client';

import { useEffect, useState } from 'react';
import { fetchDashboardSummary } from '@/lib/api';
import { DashboardSummaryResponse } from '@/lib/types';
import { KpiCard } from '@/components/KpiCard';
import { AiRecommendationCard } from '@/components/AiRecommendationCard';
import { DataHealthCard } from '@/components/DataHealthCard';
import { HorizontalBarCard } from '@/components/HorizontalBarCard';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ErrorState } from '@/components/ErrorState';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchDashboardSummary();
      setData(res);
    } catch (err: any) {
      console.error('Error fetching dashboard summary:', err);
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

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Greeting Banner */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{data.greeting}</h2>
        <p className="text-xs text-slate-500 mt-1">{data.subtitle}</p>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.values(data.kpis).map((metric, idx) => (
          <KpiCard key={idx} metric={metric} />
        ))}
      </div>

      {/* Middle Row: AI Recommendation & Data Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AiRecommendationCard data={data.ai_recommendation} />
        </div>
        <div>
          <DataHealthCard data={data.data_health_check} />
        </div>
      </div>

      {/* Bottom 2x2 Grid: Stage, Sector, Execution, Sales vs Execution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <HorizontalBarCard
          title="Sales Pipeline by Stage"
          items={data.sales_pipeline_by_stage}
          defaultBarColor="purple"
        />
        <HorizontalBarCard
          title="Pipeline by Sector"
          items={data.pipeline_by_sector}
          defaultBarColor="emerald"
        />
        <HorizontalBarCard
          title="Project Execution Status"
          items={data.project_execution_status}
          defaultBarColor="mixed"
        />
        <HorizontalBarCard
          title="Sales vs Execution Comparison"
          items={data.sales_vs_execution_comparison}
          defaultBarColor="mixed"
        />
      </div>
    </div>
  );
}
