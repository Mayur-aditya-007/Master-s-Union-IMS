'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Package,
  Layers,
  ArrowLeftRight,
  BarChart3,
  Settings,
  HelpCircle,
  Activity,
  AlertTriangle,
  Clock,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface SidebarProps {
  onOpenHelp?: () => void;
}

export function Sidebar({ onOpenHelp }: SidebarProps) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const getLabKpis = useInventoryStore((state) => state.getLabKpis);
  const settings = useInventoryStore((state) => state.settings);

  const kpis = hydrated
    ? getLabKpis()
    : {
        totalSkus: 52,
        componentSkus: 34,
        consumableSkus: 18,
        totalStockValue: 0,
        totalInventoryCapital: 0,
        belowMinCount: 0,
        outOfStockCount: 0,
        deadStockCount: 0,
        deadStockValue: 0,
        faultyUnitsCount: 0,
        activeAllotmentsCount: 0,
        overdueAllotmentsCount: 0,
        openPoCount: 0,
      };

  const navItems = [
    {
      label: 'Inventory',
      href: '/inventory',
      icon: Layers,
      badge: kpis.belowMinCount > 0 ? kpis.belowMinCount : undefined,
      badgeVariant: 'warning' as const,
    },
    {
      label: 'Allotments',
      href: '/allotments',
      icon: ArrowLeftRight,
      badge: kpis.overdueAllotmentsCount > 0 ? `${kpis.overdueAllotmentsCount} overdue` : kpis.activeAllotmentsCount > 0 ? kpis.activeAllotmentsCount : undefined,
      badgeVariant: kpis.overdueAllotmentsCount > 0 ? ('danger' as const) : ('neutral' as const),
    },
    {
      label: 'Reports & Audit',
      href: '/reports',
      icon: BarChart3,
      badge: kpis.openPoCount > 0 ? `${kpis.openPoCount} PO` : undefined,
      badgeVariant: 'info' as const,
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: Settings,
    },
  ];

  // Calculate Health percentage: percentage of SKUs that are NOT out of stock or below min
  const healthyPercentage =
    kpis.totalSkus > 0
      ? Math.max(0, Math.min(100, Math.round(((kpis.totalSkus - (kpis.belowMinCount + kpis.outOfStockCount)) / kpis.totalSkus) * 100)))
      : 100;

  return (
    <aside className="w-16 md:w-64 shrink-0 border-r border-border bg-card/60 backdrop-blur-md flex flex-col justify-between h-screen sticky top-0 z-30 transition-all duration-200">
      {/* Top Section: Brand & Nav */}
      <div className="flex flex-col">
        {/* Brand Header */}
        <div className="h-14 px-3 md:px-4 flex items-center justify-between border-b border-border">
          <Link href="/inventory" className="flex items-center gap-2.5 overflow-hidden group">
            <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-base shadow-xs shrink-0 group-hover:scale-105 transition-transform">
              <Package className="h-4.5 w-4.5" />
            </div>
            <div className="hidden md:flex flex-col overflow-hidden">
              <span className="font-bold text-sm leading-tight tracking-tight text-foreground truncate">
                {settings.labName}
              </span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider truncate">
                Inventory OS
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="p-2 md:p-3 space-y-1">
          <TooltipProvider delayDuration={200}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);

              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center justify-between px-2.5 py-2 rounded-md text-xs md:text-sm font-medium transition-all group relative',
                        isActive
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-semibold'
                          : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0 transition-colors',
                            isActive
                              ? 'text-brand-600 dark:text-brand-400'
                              : 'text-muted-foreground group-hover:text-foreground'
                          )}
                        />
                        <span className="hidden md:inline truncate">{item.label}</span>
                      </div>

                      {/* Desktop Badge */}
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            'hidden md:inline-flex text-[10px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider',
                            item.badgeVariant === 'danger'
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                              : item.badgeVariant === 'warning'
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : item.badgeVariant === 'info'
                              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}

                      {/* Tablet Mobile Indicator Dot */}
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            'md:hidden absolute top-1.5 right-1.5 h-2 w-2 rounded-full',
                            item.badgeVariant === 'danger'
                              ? 'bg-rose-500 animate-pulse'
                              : item.badgeVariant === 'warning'
                              ? 'bg-amber-500'
                              : 'bg-blue-500'
                          )}
                        />
                      )}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="md:hidden">
                    <p>{item.label}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </TooltipProvider>
        </nav>
      </div>

      {/* Bottom Section: Lab Health Widget & Help */}
      <div className="p-2 md:p-3 border-t border-border space-y-2">
        {/* Lab Health Widget (Hidden on tablet icon rail, expanded on desktop) */}
        <div className="hidden md:block p-3 rounded-lg bg-secondary/50 border border-border/60">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="flex items-center gap-1.5 text-foreground">
              <Activity className="h-3.5 w-3.5 text-emerald-500" />
              Lab Health
            </span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">{healthyPercentage}%</span>
          </div>

          <Progress value={healthyPercentage} indicatorColor="bg-emerald-500" className="h-1.5 mb-2.5 bg-muted" />

          <div className="grid grid-cols-2 gap-1 text-[11px] text-muted-foreground">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground/80">Active Loans</span>
              <span className="font-semibold text-foreground">{kpis.activeAllotmentsCount} units</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground/80">Reorder Alerts</span>
              <span className={cn('font-semibold', kpis.belowMinCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-foreground')}>
                {kpis.belowMinCount} SKUs
              </span>
            </div>
          </div>
        </div>

        {/* Help Dialog Trigger */}
        <button
          onClick={onOpenHelp}
          type="button"
          className="w-full flex items-center justify-center md:justify-start gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium text-muted-foreground hover:bg-accent/80 hover:text-foreground transition-colors"
        >
          <HelpCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="hidden md:inline">5S Lab Protocol Guide</span>
        </button>
      </div>
    </aside>
  );
}
