'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Sparkles,
  TrendingUp,
  Settings2,
  Landmark,
  FileSpreadsheet,
  Database,
  Sliders
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();

  const mainNav = [
    { name: 'Dashboard', href: '/', icon: LayoutGrid },
    { name: 'AI Analyst', href: '/ai-analyst', icon: Sparkles },
    { name: 'Sales', href: '/sales', icon: TrendingUp },
    { name: 'Operations', href: '/operations', icon: Settings2 },
    { name: 'Finance', href: '/finance', icon: Landmark },
    { name: 'Leadership Update', href: '/leadership-update', icon: FileSpreadsheet },
  ];

  const bottomNav = [
    { name: 'Data Sources', href: '/data-sources', icon: Database },
    { name: 'Settings', href: '/settings', icon: Sliders },
  ];

  return (
    <aside className="w-64 h-screen bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 select-none sticky top-0 left-0 z-30 font-sans">
      <div className="flex-1 flex flex-col min-h-0">
        {/* Logo Header */}
        <div className="p-5 flex items-center gap-3 border-b border-slate-100 shrink-0">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white shadow-sm font-bold text-lg">
            ↗
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 text-lg tracking-tight">Skylark BI</span>
            <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 bg-brand-50 text-brand-700 rounded border border-brand-100">
              AGENT
            </span>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {mainNav.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-brand-700' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Fixed Bottom Navigation (Data Sources & Settings) */}
      <div className="shrink-0 p-3 border-t border-slate-100 space-y-1 bg-white sticky bottom-0 z-10">
        {bottomNav.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-50 text-brand-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 text-slate-400" />
              {item.name}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
