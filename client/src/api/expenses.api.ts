import api from './axiosInstance';

export const getExpensesReq = async () => {
  const response = await api.get('/expenses');
  // Server returns { success, count, data: [...] }
  return response.data;
};

export const createExpenseReq = async (data: any) => {
  const response = await api.post('/expenses', data);
  // Server returns { success, data: expense }
  return response.data;
};

export const updateExpenseReq = async (id: string, data: any) => {
  const response = await api.put(`/expenses/${id}`, data);
  return response.data;
};

export const deleteExpenseReq = async (id: string) => {
  const response = await api.delete(`/expenses/${id}`);
  return response.data;
};
