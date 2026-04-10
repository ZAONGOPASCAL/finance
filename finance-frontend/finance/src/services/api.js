import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('finance_token');
      delete api.defaults.headers.common['Authorization'];
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Tableau de bord
export const dashboardService = {
  getSummary: () => api.get('/dashboard'),
  getCashFlow: () => api.get('/dashboard/cash-flow'),
  getExpensesByCategory: () => api.get('/dashboard/expenses-by-category'),
  getRecentTransactions: () => api.get('/dashboard/recent-transactions'),
  getSpendingTips: () => api.get('/insights/spending-tips'),
  getCashFlowPrediction: () => api.get('/insights/cash-flow-prediction'),
  getUnpaidClients: () => api.get('/insights/unpaid-clients'),
};

// Transactions
export const transactionService = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
  getSummary: () => api.get('/transactions/stats/summary'),
  uploadReceipt: (id, file) => {
    const form = new FormData();
    form.append('receipt', file);
    return api.post(`/transactions/${id}/receipt`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Catégories
export const categoryService = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
  getBudgetStatus: (id) => api.get(`/categories/${id}/budget-status`),
};

// Dettes
export const debtService = {
  getAll: (params) => api.get('/debts', { params }),
  getById: (id) => api.get(`/debts/${id}`),
  create: (data) => api.post('/debts', data),
  update: (id, data) => api.put(`/debts/${id}`, data),
  delete: (id) => api.delete(`/debts/${id}`),
  addPayment: (id, data) => api.post(`/debts/${id}/payments`, data),
  getPaymentHistory: (id) => api.get(`/debts/${id}/payment-history`),
  sendReminder: (id) => api.post(`/debts/${id}/send-reminder`),
};

// Factures
export const invoiceService = {
  getAll: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  delete: (id) => api.delete(`/invoices/${id}`),
  markAsPaid: (id) => api.post(`/invoices/${id}/mark-as-paid`),
  uploadFile: (id, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/invoices/${id}/upload`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getUpcomingDue: () => api.get('/invoices/upcoming/due'),
};

// Rapports
export const reportService = {
  getDaily: (params) => api.get('/reports/daily', { params }),
  getMonthly: (params) => api.get('/reports/monthly', { params }),
  getYearly: (params) => api.get('/reports/yearly', { params }),
  getCustom: (params) => api.get('/reports/custom', { params }),
  exportPdf: (params) => api.get('/reports/export/pdf', { params, responseType: 'blob' }),
  exportExcel: (params) => api.get('/reports/export/excel', { params, responseType: 'blob' }),
};

// Alertes
export const alertService = {
  getAll: () => api.get('/alerts'),
  markAsRead: (id) => api.patch(`/alerts/${id}/read`),
  markAllAsRead: () => api.post('/alerts/mark-all-read'),
  delete: (id) => api.delete(`/alerts/${id}`),
};
