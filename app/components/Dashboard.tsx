'use client';

import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { format, parseISO, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { useExpenses } from '../context/ExpenseContext';
import { CATEGORIES, CATEGORY_MAP } from '../lib/constants';
import { formatCurrency, getMonthlyExpenses, groupByCategory } from '../lib/utils';
import { Category } from '../types';

export function Dashboard() {
  const { expenses, isLoaded } = useExpenses();

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = getMonthlyExpenses(expenses, now);
    const lastMonth = getMonthlyExpenses(expenses, subMonths(now, 1));

    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const monthTotal = thisMonth.reduce((s, e) => s + e.amount, 0);
    const lastMonthTotal = lastMonth.reduce((s, e) => s + e.amount, 0);

    const byCat = groupByCategory(thisMonth);
    const topCategory = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];

    // Pie data from this month
    const pieData = CATEGORIES.map((c) => ({
      name: c.label,
      value: byCat[c.label as Category] ?? 0,
      color: c.color,
    })).filter((d) => d.value > 0);

    // Bar chart: last 6 months
    const barData = Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(now, 5 - i);
      const start = startOfMonth(d);
      const end = endOfMonth(d);
      const total = expenses
        .filter((e) => {
          try {
            return isWithinInterval(parseISO(e.date), { start, end });
          } catch {
            return false;
          }
        })
        .reduce((s, e) => s + e.amount, 0);
      return { month: format(d, 'MMM'), total: parseFloat(total.toFixed(2)) };
    });

    const monthChange =
      lastMonthTotal > 0 ? ((monthTotal - lastMonthTotal) / lastMonthTotal) * 100 : null;

    return { total, monthTotal, lastMonthTotal, topCategory, pieData, barData, monthChange };
  }, [expenses]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Expenses"
          value={formatCurrency(stats.total)}
          subtitle={`${expenses.length} transactions`}
          icon="💳"
          color="indigo"
        />
        <StatCard
          title="This Month"
          value={formatCurrency(stats.monthTotal)}
          subtitle={
            stats.monthChange !== null
              ? `${stats.monthChange >= 0 ? '+' : ''}${stats.monthChange.toFixed(1)}% vs last month`
              : 'First month of data'
          }
          icon="📅"
          color={stats.monthChange !== null && stats.monthChange < 0 ? 'green' : 'orange'}
        />
        <StatCard
          title="Last Month"
          value={formatCurrency(stats.lastMonthTotal)}
          subtitle="Previous month total"
          icon="📆"
          color="blue"
        />
        <StatCard
          title="Top Category"
          value={
            stats.topCategory
              ? `${CATEGORY_MAP[stats.topCategory[0]]?.icon} ${stats.topCategory[0]}`
              : '–'
          }
          subtitle={stats.topCategory ? formatCurrency(stats.topCategory[1]) + ' this month' : 'No data yet'}
          icon="🏆"
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly bar chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Spending – Last 6 Months</h2>
          {stats.barData.every((d) => d.total === 0) ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.barData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value)), 'Spent']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                />
                <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category pie chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            This Month by Category
          </h2>
          {stats.pieData.length === 0 ? (
            <EmptyChart />
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie
                    data={stats.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {stats.pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [formatCurrency(Number(value)), 'Spent']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {stats.pieData.map((d) => {
                  const total = stats.pieData.reduce((s, x) => s + x.value, 0);
                  const pct = total > 0 ? ((d.value / total) * 100).toFixed(0) : '0';
                  return (
                    <div key={d.name} className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: d.color }}
                      />
                      <span className="text-xs text-gray-600 flex-1 truncate">{d.name}</span>
                      <span className="text-xs font-medium text-gray-700">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Category breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Category Breakdown – This Month</h2>
        <div className="space-y-3">
          {CATEGORIES.map((cat) => {
            const amount = groupByCategory(getMonthlyExpenses(expenses))[cat.label as Category] ?? 0;
            const monthTotal = stats.monthTotal || 1;
            const pct = (amount / monthTotal) * 100;
            return (
              <div key={cat.label} className="flex items-center gap-3">
                <span className="text-base w-6 text-center">{cat.icon}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{cat.label}</span>
                    <span className="font-medium text-gray-800">{formatCurrency(amount)}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
                <span className="text-xs text-gray-400 w-10 text-right">{pct.toFixed(0)}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  color: 'indigo' | 'green' | 'orange' | 'blue' | 'purple';
}) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
          <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
          <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>
        </div>
        <span className={`text-xl p-2 rounded-lg ${colors[color]}`}>{icon}</span>
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-[200px] flex items-center justify-center text-gray-400 text-sm">
      No data to display yet
    </div>
  );
}
