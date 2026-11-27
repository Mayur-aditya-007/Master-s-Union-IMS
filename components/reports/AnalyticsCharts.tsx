'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useInventoryStore } from '@/store/useInventoryStore';
import {
  getFastestMovingItems,
  getCategoryValuationData,
  generateSmartSuggestions,
  getDailyActivityTrends,
} from '@/lib/analytics';
import { formatINR } from '@/lib/format';

const PIE_COLORS = [
  '#4F46E5', // Indigo
  '#0EA5E9', // Sky
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#64748B', // Slate
];

export function AnalyticsCharts() {
  const items = useInventoryStore((state) => state.items);
  const ledger = useInventoryStore((state) => state.ledger);
  const purchaseOrders = useInventoryStore((state) => state.purchaseOrders);

  // Analytics data
  const fastMoving = useMemo(
    () =>
      getFastestMovingItems(items, ledger, 8).map((f) => ({
        code: f.item.code,
        name: f.item.name,
        totalQty: f.totalConsumed,
      })),
    [items, ledger]
  );
  const categoryData = useMemo(() => getCategoryValuationData(items), [items]);
  const suggestions = useMemo(
    () => generateSmartSuggestions(items, ledger, purchaseOrders),
    [items, ledger, purchaseOrders]
  );
  const dailyTrends = useMemo(() => getDailyActivityTrends(ledger, 14), [ledger]);

  return (
    <div className="space-y-6">
      {/* AI Smart Suggestions Row */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-brand-600" />
          Makerspace AI Smart Recommendations &amp; Warnings ({suggestions.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {suggestions.map((sug) => (
            <div
              key={sug.id}
              className={`rounded-xl border p-4 bg-card shadow-xs flex flex-col justify-between ${
                sug.type === 'CRITICAL_REORDER' || sug.type === 'REORDER_URGENT'
                  ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50/20'
                  : sug.type === 'DEAD_STOCK_REVIEW' || sug.type === 'DEAD_STOCK'
                  ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/20'
                  : 'border-blue-200 dark:border-blue-900/60 bg-blue-50/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant="outline"
                    className={`text-[10px] py-0 uppercase ${
                      sug.severity === 'critical'
                        ? 'border-rose-300 text-rose-700 bg-rose-50'
                        : sug.severity === 'warning'
                        ? 'border-amber-300 text-amber-700 bg-amber-50'
                        : 'border-blue-300 text-blue-700 bg-blue-50'
                    }`}
                  >
                    {sug.severity}
                  </Badge>
                  {sug.itemCode && (
                    <span className="font-mono text-xs font-bold text-foreground">
                      {sug.itemCode}
                    </span>
                  )}
                </div>

                <h4 className="text-xs font-bold text-foreground mt-2">{sug.title}</h4>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                  {sug.message}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-border/50 text-[11px] font-semibold text-brand-600 flex items-center justify-between">
                <span>{sug.actionLabel || 'Review Item'}</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top 2 Charts: 14-Day Activity Trend + Fastest Moving */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 1: 14-Day Movement Trends */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-brand-600" />
              14-Day Movement Velocity (Issues vs Returns vs Consumed)
            </h4>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIssue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorReturn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorConsume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#0f172a',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="issues"
                  name="Loans Issued"
                  stroke="#F59E0B"
                  fillOpacity={1}
                  fill="url(#colorIssue)"
                />
                <Area
                  type="monotone"
                  dataKey="returns"
                  name="Items Returned"
                  stroke="#10B981"
                  fillOpacity={1}
                  fill="url(#colorReturn)"
                />
                <Area
                  type="monotone"
                  dataKey="consumed"
                  name="Consumables Used"
                  stroke="#8B5CF6"
                  fillOpacity={1}
                  fill="url(#colorConsume)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Fastest Moving Components */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              Top 8 High-Velocity Components (30-Day Checkouts)
            </h4>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fastMoving} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="code" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(val: number) => [`${val} units`, 'Checkouts']}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#0f172a',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Bar dataKey="totalQty" name="Units Issued" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Chart: Category Inventory Valuation Donut */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-3">
        <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
          <PieIcon className="h-4 w-4 text-indigo-600" />
          Capital Distribution by Category (Total Valuation in ₹)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="totalValue"
                  nameKey="category"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => [formatINR(val), 'Valuation']}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#0f172a',
                    border: '1px solid #e2e8f0',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category List */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {categoryData.slice(0, 10).map((cat, i) => (
              <div key={cat.category} className="flex items-center gap-2 p-1.5 rounded bg-muted/30">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                <div className="min-w-0 flex-1">
                  <span className="font-mono font-bold text-foreground">{cat.category}</span>
                  <div className="text-[11px] text-muted-foreground font-mono">
                    {formatINR(cat.totalValue)} ({cat.count} SKUs)
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
