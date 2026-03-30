import { create } from 'zustand';
import type { ExpenseState, Expense } from '../types/expense';
import { getExpensesReq, createExpenseReq, updateExpenseReq, deleteExpenseReq } from '../api/expenses.api';

export const useExpenseStore = create<ExpenseState>((set) => ({
  expenses: [],
  loading: false,
  error: null,
  
  fetchExpenses: async () => {
    set({ loading: true, error: null });
    try {
      const res = await getExpensesReq();
      // Server shape: { success, count, data: [...] }
      set({ expenses: res.data ?? [], loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  addExpense: async (expenseData) => {
    // Optimistic — insert a temp item immediately
    const tempId = `temp-${Date.now()}`;
    const optimistic = { _id: tempId, ...expenseData } as Expense;
    set((state) => ({ expenses: [optimistic, ...state.expenses] }));
    try {
      const res = await createExpenseReq(expenseData);
      // Replace temp with real data from server
      set((state) => ({
        expenses: state.expenses.map((e) => (e._id === tempId ? res.data : e)),
      }));
    } catch (err: any) {
      // Rollback on failure
      set((state) => ({
        expenses: state.expenses.filter((e) => e._id !== tempId),
        error: err.response?.data?.message || err.message,
      }));
      throw err;
    }
  },

  updateExpense: async (id, expenseData) => {
    try {
      const res = await updateExpenseReq(id, expenseData);
      set((state) => ({
        expenses: state.expenses.map((e) => (e._id === id ? res.data : e)),
      }));
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message });
      throw err;
    }
  },

  deleteExpense: async (id) => {
    // Optimistic removal
    set((state) => ({ expenses: state.expenses.filter((e) => e._id !== id) }));
    try {
      await deleteExpenseReq(id);
    } catch (err: any) {
      // Re-fetch if failed to stay consistent
      const res = await getExpensesReq();
      set({ expenses: res.data ?? [], error: err.response?.data?.message || err.message });
      throw err;
    }
  },
}));
