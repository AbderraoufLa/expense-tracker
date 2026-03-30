import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Flag, TrendingDown } from 'lucide-react';
import { useExpenseStore } from '../store/expenseStore';

const MONTHLY_BUDGET_KEY = 'serene_budget_limit';

const Budget: React.FC = () => {
  const { expenses, fetchExpenses } = useExpenseStore();
  const [limit, setLimit] = useState<number>(() => {
    return parseFloat(localStorage.getItem(MONTHLY_BUDGET_KEY) || '2000');
  });
  const [inputVal, setInputVal] = useState(String(limit));

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const now = new Date();
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalSpent = thisMonth.reduce((s, e) => s + e.amount, 0);
  const remaining  = Math.max(limit - totalSpent, 0);
  const pct        = Math.min((totalSpent / limit) * 100, 100);

  const barColor =
    pct < 60 ? 'var(--color-money-green)' :
    pct < 85 ? 'var(--color-warning-amber)' :
    'var(--color-alert-coral)';

  // Spending by category
  const catTotals: Record<string, number> = {};
  thisMonth.forEach((e) => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });
  const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

  const CATEGORY_COLORS: Record<string, string> = {
    Food: '#0ea5e9', Groceries: '#0ea5e9', Dining: '#f59e0b', Transport: '#8b5cf6',
    Health: '#10b981', Entertainment: '#ec4899', Utilities: '#6b7280',
    Shopping: '#f97316', Housing: '#0d9488', Subscriptions: '#3b82f6', Other: '#9ca3af',
  };

  const handleSaveBudget = () => {
    const val = parseFloat(inputVal);
    if (isNaN(val) || val <= 0) { toast.error('Enter a valid budget amount'); return; }
    setLimit(val);
    localStorage.setItem(MONTHLY_BUDGET_KEY, String(val));
    toast.success('Monthly budget updated');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-4xl mx-auto"
    >
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-[var(--color-text-main)] tracking-tight mb-2">Budget</h1>
        <p className="text-[var(--color-text-muted)] font-medium">Mindful spending — track your monthly limit.</p>
      </header>

      {/* Budget setter card */}
      <section className="bg-white border border-[var(--color-border-subtle)] rounded-3xl p-8 mb-8 shadow-sm">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
              Monthly Limit
            </label>
            <div className="flex items-center text-3xl font-bold text-[var(--color-text-main)] border-b-2 border-gray-100 focus-within:border-[var(--color-primary-base)] transition-colors pb-2">
              <span className="mr-2 text-[var(--color-text-muted)] text-2xl">$</span>
              <input
                type="number"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="w-full bg-transparent outline-none tabular-nums"
                step="50"
                min="1"
              />
            </div>
          </div>
          <button
            onClick={handleSaveBudget}
            className="px-6 py-3 bg-[var(--color-primary-base)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-2xl transition-all hover:shadow-lg hover:shadow-sky-500/25 active:scale-[0.98] whitespace-nowrap"
          >
            Save Budget
          </button>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Total Budget',  value: `$${limit.toLocaleString()}`, sub: 'this month', icon: <Flag size={18} className="text-amber-400" /> },
          { label: 'Total Spent',   value: `$${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, sub: `${pct.toFixed(0)}% used` },
          { label: 'Remaining',     value: `$${remaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, sub: 'available', icon: <TrendingDown size={18} className="text-[var(--color-money-green)]" /> },
        ].map((c, i) => (
          <div key={i} className="bg-[var(--color-bg-base)] rounded-3xl p-6">
            <p className="text-[10px] uppercase font-bold text-[var(--color-text-muted)] tracking-widest mb-3">{c.label}</p>
            <h2 className="text-2xl font-bold tabular-nums text-[var(--color-text-main)]">{c.value}</h2>
            <p className="text-xs text-[var(--color-text-muted)] font-medium mt-1">{c.sub}</p>
          </div>
        ))}
      </section>

      {/* Budget progress bar */}
      <section className="bg-white border border-[var(--color-border-subtle)] rounded-3xl p-8 mb-8 shadow-sm">
        <div className="flex justify-between text-sm font-bold text-[var(--color-text-main)] mb-4">
          <span>Budget Progress</span>
          <span style={{ color: barColor }}>{pct.toFixed(1)}% used</span>
        </div>
        <div className="h-5 w-full bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: barColor }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-3 text-xs font-semibold text-[var(--color-text-muted)]">
          <span>$0</span>
          <span>${(limit / 2).toLocaleString()}</span>
          <span>${limit.toLocaleString()}</span>
        </div>
        {pct >= 85 && (
          <p className="mt-4 text-sm font-semibold text-[var(--color-alert-coral)] bg-red-50 px-4 py-2.5 rounded-xl">
            ⚠️ You've used {pct.toFixed(0)}% of your budget — consider slowing down.
          </p>
        )}
        {pct >= 60 && pct < 85 && (
          <p className="mt-4 text-sm font-semibold text-amber-700 bg-amber-50 px-4 py-2.5 rounded-xl">
            You're past the halfway mark — stay aware of upcoming expenses.
          </p>
        )}
      </section>

      {/* Category breakdown */}
      {sorted.length > 0 && (
        <section className="bg-white border border-[var(--color-border-subtle)] rounded-3xl p-8 shadow-sm">
          <h3 className="font-bold text-base text-[var(--color-text-main)] mb-6">Spending by Category</h3>
          <div className="space-y-5">
            {sorted.map(([cat, total]) => {
              const catPct = (total / limit) * 100;
              const color = CATEGORY_COLORS[cat] ?? '#9ca3af';
              return (
                <div key={cat}>
                  <div className="flex justify-between text-sm font-semibold text-[var(--color-text-main)] mb-2">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: color }} />
                      {cat}
                    </span>
                    <span className="tabular-nums">${total.toFixed(2)}</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(catPct, 100)}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {thisMonth.length === 0 && (
        <section className="text-center py-16 text-[var(--color-text-muted)]">
          <p className="font-semibold text-base">No expenses logged this month.</p>
          <p className="text-sm mt-1">Add your first expense to start tracking your budget.</p>
        </section>
      )}
    </motion.div>
  );
};

export default Budget;
