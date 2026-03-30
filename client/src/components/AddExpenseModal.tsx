import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { X, Plus, Calendar as CalendarIcon, ChevronDown } from 'lucide-react';
import { useExpenseStore } from '../store/expenseStore';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { name: 'Dining',        color: '#f59e0b' },
  { name: 'Groceries',     color: '#0ea5e9' },
  { name: 'Transport',     color: '#8b5cf6' },
  { name: 'Health',        color: '#10b981' },
  { name: 'Shopping',      color: '#f97316' },
  { name: 'Entertainment', color: '#ec4899' },
  { name: 'Utilities',     color: '#6b7280' },
  { name: 'Housing',       color: '#0d9488' },
  { name: 'Subscriptions', color: '#3b82f6' },
  { name: 'Other',         color: '#9ca3af' },
];

const today = new Date().toISOString().split('T')[0];

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose }) => {
  const addExpense = useExpenseStore((s) => s.addExpense);

  const [amount, setAmount]     = useState('');
  const [title, setTitle]       = useState('');
  const [category, setCategory] = useState('Dining');
  const [date, setDate]         = useState(today);
  const [note, setNote]         = useState('');
  const [showMore, setShowMore] = useState(false);
  const [loading, setLoading]   = useState(false);

  const reset = () => {
    setAmount(''); setTitle(''); setCategory('Dining');
    setDate(today); setNote(''); setShowMore(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (!date) {
      toast.error('Please pick a date');
      return;
    }
    setLoading(true);
    try {
      await addExpense({
        title: title || `${category} Expense`,
        amount: parseFloat(amount),
        category,
        date,
        note: note || undefined,
      });
      toast.success('Expense added ✓');
      reset();
      onClose();
    } catch {
      toast.error('Failed to save expense — please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl"
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-7">
              <h2 className="text-xl font-bold text-[var(--color-text-main)]">New Expense</h2>
              <button onClick={handleClose} className="text-[var(--color-text-muted)] hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Amount */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                  Total Amount
                </label>
                <div className="flex items-center text-4xl font-bold text-[var(--color-primary-base)] border-b-2 border-gray-100 focus-within:border-[var(--color-primary-base)] transition-colors pb-2">
                  <span className="mr-2 text-[var(--color-text-muted)]">$</span>
                  <input
                    id="expense-amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-transparent outline-none tabular-nums placeholder:text-gray-200"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                  Description <span className="font-normal normal-case">(optional)</span>
                </label>
                <input
                  id="expense-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`${category} Expense`}
                  className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all placeholder:text-gray-300"
                />
              </div>

              {/* Category chips */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setCategory(cat.name)}
                      className="px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all"
                      style={
                        category === cat.name
                          ? { backgroundColor: cat.color, color: '#fff', boxShadow: `0 4px 12px ${cat.color}50` }
                          : { backgroundColor: '#f3f4f6', color: '#374151' }
                      }
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                  Date
                </label>
                <div className="flex items-center gap-3 bg-[var(--color-bg-base)] px-4 py-2.5 rounded-xl border border-transparent focus-within:border-[var(--color-primary-base)] transition-colors">
                  <CalendarIcon size={16} className="text-[var(--color-primary-base)] flex-shrink-0" />
                  <input
                    id="expense-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-transparent outline-none text-sm font-medium text-[var(--color-text-main)] w-full"
                    required
                  />
                </div>
              </div>

              {/* Expandable note section */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowMore(!showMore)}
                  className="flex items-center gap-2 text-sm font-semibold text-[var(--color-primary-base)] hover:text-[var(--color-primary-hover)] transition-colors"
                >
                  <ChevronDown size={15} className={`transition-transform ${showMore ? 'rotate-180' : ''}`} />
                  {showMore ? 'Hide details' : 'Add note'}
                </button>
                <AnimatePresence>
                  {showMore && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden mt-3"
                    >
                      <textarea
                        id="expense-note"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Any notes about this expense…"
                        rows={2}
                        className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all placeholder:text-gray-300 resize-none"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit */}
              <button
                id="expense-submit"
                type="submit"
                disabled={loading}
                className="w-full bg-[var(--color-primary-base)] hover:bg-[var(--color-primary-hover)] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-2xl transition-all hover:shadow-lg hover:shadow-sky-500/30 active:scale-[0.98]"
              >
                {loading ? 'Saving…' : 'Save Expense'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddExpenseModal;
