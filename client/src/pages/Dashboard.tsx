import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Flag, Zap, UserCircle } from 'lucide-react';
import {
  LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip,
  BarChart, Bar, Cell,
} from 'recharts';
import { useExpenseStore } from '../store/expenseStore';
import { useAuthStore } from '../store/authStore';

// ── Animated counter hook ────────────────────────────────────────────
function useCountUp(target: number, duration = 700) {
  const [value, setValue] = React.useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(Math.round(target * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return value;
}

// ── Category config ───────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  Food: '#0ea5e9',
  Groceries: '#0ea5e9',
  Dining: '#f59e0b',
  Transport: '#8b5cf6',
  Health: '#10b981',
  Entertainment: '#ec4899',
  Utilities: '#6b7280',
  Shopping: '#f97316',
  Housing: '#0d9488',
  Subscriptions: '#3b82f6',
  Other: '#9ca3af',
};

const MONTHLY_BUDGET = 2000;

// ── Main Component ────────────────────────────────────────────────────
const Dashboard: React.FC = () => {
  const { expenses, loading, fetchExpenses } = useExpenseStore();
  const user = useAuthStore((s) => s.user);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  // ── Derived stats ────────────────────────────────────────────────
  const now = new Date();
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalSpent = thisMonth.reduce((s, e) => s + e.amount, 0);
  const remaining = Math.max(MONTHLY_BUDGET - totalSpent, 0);
  const budgetPct = Math.min((totalSpent / MONTHLY_BUDGET) * 100, 100);
  const budgetColor =
    budgetPct < 60 ? 'var(--color-money-green)' :
    budgetPct < 85 ? 'var(--color-warning-amber)' :
    'var(--color-alert-coral)';

  // Average daily this month
  const daysElapsed = now.getDate();
  const avgDaily = daysElapsed > 0 ? totalSpent / daysElapsed : 0;

  // Top category
  const catTotals: Record<string, number> = {};
  thisMonth.forEach((e) => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCats[0]?.[0] ?? '—';

  // Weekly spending (last 7 days)
  const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    const dayLabel = weekDays[d.getDay()];
    const spend = expenses
      .filter((e) => {
        const ed = new Date(e.date);
        return ed.toDateString() === d.toDateString();
      })
      .reduce((s, e) => s + e.amount, 0);
    return { day: dayLabel, spend: parseFloat(spend.toFixed(2)) };
  });

  // Category bar chart (top 6)
  const catChartData = sortedCats.slice(0, 6).map(([name, total]) => ({ name, total }));

  // Recent 5 transactions
  const recent = [...thisMonth]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Animated counters
  const animTotal    = useCountUp(Math.round(totalSpent));
  const animAvg      = useCountUp(Math.round(avgDaily));
  const animBudget   = useCountUp(MONTHLY_BUDGET);
  const animRemain   = useCountUp(Math.round(remaining));

  // ── Skeleton ─────────────────────────────────────────────────────
  if (loading && expenses.length === 0) {
    return (
      <div className="w-full max-w-6xl mx-auto animate-pulse space-y-8">
        <div className="h-8 bg-gray-100 rounded-2xl w-1/3" />
        <div className="h-4 bg-gray-100 rounded-full w-2/3" />
        <div className="grid grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-3xl" />)}
        </div>
        <div className="grid grid-cols-3 gap-8">
          <div className="col-span-2 h-72 bg-gray-100 rounded-3xl" />
          <div className="h-72 bg-gray-100 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-6xl mx-auto"
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex items-center justify-between mb-12">
        <div>
          <h3 className="text-[var(--color-text-muted)] font-semibold text-sm tracking-wide mb-1">
            {now.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h3>
          <h1 className="text-5xl font-extrabold text-[var(--color-text-main)] tracking-tight">
            You have <span className="text-[var(--color-money-green)]">${animRemain.toLocaleString()}</span> left
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-1.5 rounded-full font-bold text-xs tracking-wider border border-orange-100">
            <Zap size={13} className="fill-orange-500" /> 12 DAY STREAK
          </div>
          <button className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] transition-colors">
            <UserCircle size={28} />
          </button>
          <span className="text-sm font-semibold text-[var(--color-text-main)]">{user?.name}</span>
        </div>
      </header>

      {/* ── Budget bar ─────────────────────────────────────────── */}
      <section className="mb-10 pl-1">
        <div className="flex justify-between text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest mb-3">
          <span>Monthly Budget Utilization</span>
          <span>{budgetPct.toFixed(0)}% Spent</span>
        </div>
        <div className="h-3.5 w-full max-w-3xl bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: budgetColor }}
            initial={{ width: 0 }}
            animate={{ width: `${budgetPct}%` }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </div>
      </section>

      {/* ── Metric Cards ───────────────────────────────────────── */}
      <section className="grid grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Total Spent', value: `$${animTotal.toLocaleString()}`, delta: null, icon: <TrendingUp size={14} className="mr-1" /> },
          { label: 'Average Daily', value: `$${animAvg.toLocaleString()}`, delta: null, icon: <TrendingDown size={14} className="mr-1" /> },
          { label: 'Monthly Goal', value: `$${animBudget.toLocaleString()}`, delta: null, icon: <Flag size={18} className="absolute right-6 top-6 text-amber-300" fill="currentColor" /> },
          { label: 'Top Category', value: topCategory, delta: null, icon: null },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.35 }}
            className="bg-[var(--color-bg-base)] rounded-3xl p-6 relative"
          >
            <p className="text-[10px] uppercase font-bold text-[var(--color-text-muted)] tracking-widest mb-3">{card.label}</p>
            <h2 className="text-3xl font-bold tabular-nums text-[var(--color-text-main)]">{card.value}</h2>
            {i === 2 && <Flag size={20} className="absolute right-6 top-6 text-amber-300" fill="currentColor" />}
          </motion.div>
        ))}
      </section>

      {/* ── Charts + Recents ───────────────────────────────────── */}
      <section className="grid grid-cols-3 gap-8">
        {/* Weekly line chart */}
        <div className="col-span-2 bg-[var(--color-bg-base)] rounded-3xl p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="font-bold text-lg text-[var(--color-text-main)] mb-1">Weekly Spending</h3>
              <p className="text-[var(--color-text-muted)] text-sm font-medium">Last 7 days</p>
            </div>
          </div>
          {weeklyData.every((d) => d.spend === 0) ? (
            <div className="h-[220px] flex flex-col items-center justify-center text-center">
              <p className="text-[var(--color-text-muted)] font-medium text-sm">No spending logged this week.</p>
              <p className="text-[var(--color-text-muted)] text-xs mt-1">Add your first expense to see your pattern.</p>
            </div>
          ) : (
            <div className="h-[220px] -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 700 }} dy={10} />
                  <YAxis hide domain={['dataMin - 5', 'dataMax + 20']} />
                  <Tooltip
                    cursor={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '12px' }}
                    formatter={(v: number) => [`$${v}`, 'Spent']}
                  />
                  <Line type="monotone" dataKey="spend" stroke="#0284c7" strokeWidth={3}
                    dot={{ r: 4, fill: '#0284c7', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#0ea5e9', stroke: '#fff', strokeWidth: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right column: recents + category breakdown */}
        <div className="col-span-1 flex flex-col gap-6">
          {/* Recent transactions */}
          <div className="bg-white rounded-3xl border border-[var(--color-border-subtle)] p-6 shadow-sm flex-1">
            <h3 className="font-bold text-base text-[var(--color-text-main)] mb-5">Recent Activity</h3>
            {recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-[var(--color-text-muted)] text-sm font-medium">Nothing tracked yet.</p>
                <p className="text-[var(--color-text-muted)] text-xs mt-1">Log your first expense to start.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recent.map((exp) => (
                  <div key={exp._id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[exp.category] ?? '#9ca3af' }}
                      >
                        {exp.category[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[var(--color-text-main)] leading-tight">{exp.title}</p>
                        <p className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest">{exp.category}</p>
                      </div>
                    </div>
                    <span className="font-bold text-sm tabular-nums text-red-500">-${exp.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category breakdown mini-bar */}
          {catChartData.length > 0 && (
            <div className="bg-[var(--color-bg-base)] rounded-3xl p-6">
              <h3 className="font-bold text-sm text-[var(--color-text-main)] mb-4">By Category</h3>
              <div className="h-[120px] -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={catChartData} layout="vertical" barSize={8}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false}
                      tick={{ fontSize: 10, fill: '#6b7280', fontWeight: 600 }} width={72} />
                    <Tooltip
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '12px' }}
                      formatter={(v: number) => [`$${v.toFixed(2)}`, '']}
                    />
                    <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                      {catChartData.map((entry) => (
                        <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] ?? '#9ca3af'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
};

export default Dashboard;
