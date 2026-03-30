export interface Expense {
  _id: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  note?: string;
  receiptUrl?: string;
  isRecurring: boolean;
  createdAt: string;
}

export interface ExpenseState {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
  fetchExpenses: () => Promise<void>;
  addExpense: (expenseData: Partial<Expense>) => Promise<void>;
  updateExpense: (id: string, expenseData: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}
