'use client';

import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export function EmptyState({
  title = 'No Data Found',
  description = 'There are no active records matching the current criteria.',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-10 bg-white rounded-2xl border border-slate-200 text-center my-6">
      <FolderOpen className="w-10 h-10 text-slate-300 mb-3" />
      <h4 className="text-sm font-bold text-slate-800 mb-1">{title}</h4>
      <p className="text-xs text-slate-500">{description}</p>
    </div>
  );
}
