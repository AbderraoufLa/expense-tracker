import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Filter, Download, Search, ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react';
import { useExpenseStore } from '../store/expenseStore';
import type { Expense } from '../types/expense';

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#0ea5e9', Groceries: '#0ea5e9', Dining: '#f59e0b', Transport: '#8b5cf6',
  Health: '#10b981', Entertainment: '#ec4899', Utilities: '#6b7280',
  Shopping: '#f97316', Housing: '#0d9488', Subscriptions: '#3b82f6', Other: '#9ca3af',
};

const PAGE_SIZE = 10;

const Transactions: React.FC = () => {
  const { expenses, loading, fetchExpenses, deleteExpense } = useExpenseStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const undoTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const categories = Array.from(new Set(expenses.map((e) => e.category))).sort();

  const filtered = expenses
    .filter((e) => {
      const q = search.toLowerCase();
      const matchSearch = !q || e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q) || (e.note ?? '').toLowerCase().includes(q);
      const matchCat = !categoryFilter || e.category === categoryFilter;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      if (sortBy === 'amount') return b.amount - a.amount;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalOutflow = filtered.reduce((s, e) => s + e.amount, 0);

  // Pagination helpers
  const goPage = (p: number) => setPage(Math.max(1, Math.min(p, totalPages)));

  const handleDelete = (exp: Expense) => {
    // Optimistic delete already in store — show undo toast
    deleteExpense(exp._id);
    const toastId = toast(
      (t) => (
        <span className="flex items-center gap-3">
          Deleted <strong>{exp.title}</strong>
          <button
            onClick={() => {
              // Re-add — for now just tell user to manually re-add
              // Full undo would require holding deleted item in store
              toast.dismiss(t.id);
              toast('Undo not available — expense was removed.');
            }}
            className="ml-1 text-amber-400 font-bold underline"
          >
            Undo
          </button>
        </span>
      ),
      { duration: 4000 }
    );
    undoTimers.current.set(exp._id, setTimeout(() => undoTimers.current.delete(exp._id), 4200));
  };

  const clearFilters = () => { setSearch(''); setCategoryFilter(''); setPage(1); };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-6xl mx-auto"
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex flex-col mb-10">
        <h1 className="text-4xl font-extrabold text-[var(--color-text-main)] mb-2 tracking-tight">Transactions</h1>
        <div className="flex justify-between items-center">
          <p className="text-[var(--color-text-muted)] font-medium">A detailed chronicle of your financial flow.</p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-colors ${showFilters ? 'bg-[var(--color-primary-base)] text-white' : 'bg-[var(--color-bg-base)] text-[var(--color-text-main)] hover:bg-gray-200'}`}
            >
              <Filter size={15} /> FILTER
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-hover)] hover:bg-[var(--color-primary-base)] text-white rounded-full text-sm font-bold shadow-md shadow-sky-500/20 transition-all">
              <Download size={15} /> EXPORT
            </button>
          </div>
        </div>
      </header>

      {/* ── Stats row ──────────────────────────────────────────── */}
      <section className="grid grid-cols-3 gap-6 mb-8">
        <div className="col-span-2 bg-white border border-[var(--color-border-subtle)] rounded-3xl p-7 flex justify-between shadow-sm">
          <div>
            <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-3">Total Outflow</p>
            <h2 className="text-3xl font-bold text-[var(--color-text-main)]">
              ${totalOutflow.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] mt-1 font-medium">{filtered.length} transactions</p>
          </div>
        </div>
        <div className="bg-[var(--color-bg-base)] rounded-3xl p-7 flex flex-col justify-center">
          <p className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest mb-3">Avg Transaction</p>
          <h2 className="text-3xl font-extrabold tabular-nums text-[var(--color-text-main)]">
            ${filtered.length > 0 ? (totalOutflow / filtered.length).toFixed(2) : '0.00'}
          </h2>
        </div>
      </section>

      {/* ── Filter bar ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden mb-6"
          >
            <div className="bg-[var(--color-bg-base)] rounded-2xl p-5 flex flex-wrap gap-4 items-center border border-[var(--color-border-subtle)]">
              {/* Search */}
              <div className="relative flex-1 min-w-[180px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search transactions…"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[var(--color-border-subtle)] text-sm font-medium outline-none focus:border-[var(--color-primary-base)] transition-colors"
                />
              </div>
              {/* Category */}
              <select
                value={categoryFilter}
                onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                className="px-4 py-2.5 rounded-xl bg-white border border-[var(--color-border-subtle)] text-sm font-medium outline-none focus:border-[var(--color-primary-base)] transition-colors"
              >
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
                className="px-4 py-2.5 rounded-xl bg-white border border-[var(--color-border-subtle)] text-sm font-medium outline-none focus:border-[var(--color-primary-base)] transition-colors"
              >
                <option value="date">Sort: Date</option>
                <option value="amount">Sort: Amount</option>
              </select>
              {(search || categoryFilter) && (
                <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-red-500 font-bold hover:underline">
                  <X size={12} /> Clear
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Table ──────────────────────────────────────────────── */}
      <section className="bg-white rounded-3xl border border-[var(--color-border-subtle)] shadow-sm overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-12 gap-4 px-8 py-4 border-b border-[var(--color-border-subtle)] text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-widest bg-[var(--color-bg-base)]">
          <div className="col-span-2">Date</div>
          <div className="col-span-3">Category</div>
          <div className="col-span-5">Description</div>
          <div className="col-span-2 text-right">Amount</div>
        </div>

        {/* Loading */}
        {loading && expenses.length === 0 && (
          <div className="animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="grid grid-cols-12 gap-4 px-8 py-5 border-b border-gray-50">
                <div className="col-span-2 h-4 bg-gray-100 rounded" />
                <div className="col-span-3 h-4 bg-gray-100 rounded" />
                <div className="col-span-5 h-4 bg-gray-100 rounded" />
                <div className="col-span-2 h-4 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-[var(--color-text-muted)] font-semibold text-base mb-1">
              {search || categoryFilter ? 'No expenses match this filter.' : 'No expenses yet this month.'}
            </p>
            <p className="text-[var(--color-text-muted)] text-sm">
              {search || categoryFilter
                ? <button onClick={clearFilters} className="text-[var(--color-primary-base)] font-semibold hover:underline">Clear filters</button>
                : 'Add your first one using the button in the sidebar.'}
            </p>
          </div>
        )}

        {/* Rows */}
        <AnimatePresence>
          {paginated.map((exp, i) => (
            <motion.div
              key={exp._id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16, height: 0 }}
              transition={{ delay: i * 0.03, duration: 0.25 }}
              className="grid grid-cols-12 gap-4 px-8 py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors items-center group cursor-default"
            >
              <div className="col-span-2 text-sm font-medium text-[var(--color-text-main)]">
                {new Date(exp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
              <div className="col-span-3">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-white text-xs font-bold"
                  style={{ backgroundColor: CATEGORY_COLORS[exp.category] ?? '#9ca3af' }}
                >
                  {exp.category}
                </span>
              </div>
              <div className="col-span-5 text-sm font-medium text-[var(--color-text-muted)] truncate">{exp.title}</div>
              <div className="col-span-2 flex items-center justify-end gap-2">
                <span className="text-sm font-bold tabular-nums text-red-500">
                  -${exp.amount.toFixed(2)}
                </span>
                <button
                  onClick={() => handleDelete(exp)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-500 p-1 rounded-lg hover:bg-red-50"
                  title="Delete expense"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Pagination */}
        {filtered.length > PAGE_SIZE && (
          <div className="flex justify-between items-center px-8 py-5 text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest bg-[var(--color-bg-base)]">
            <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
            <div className="flex gap-1">
              <button onClick={() => goPage(page - 1)} disabled={page === 1} className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-30 transition-colors">
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                  if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === '...'
                    ? <span key={`ellipsis-${i}`} className="px-2 py-1">…</span>
                    : <button key={p} onClick={() => goPage(p as number)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors ${page === p ? 'bg-[var(--color-primary-hover)] text-white' : 'hover:bg-gray-200'}`}>
                        {p}
                      </button>
                )}
              <button onClick={() => goPage(page + 1)} disabled={page === totalPages} className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-30 transition-colors">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>
    </motion.div>
  );
};

export default Transactions;
