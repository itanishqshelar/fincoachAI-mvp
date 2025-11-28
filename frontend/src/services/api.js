import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with auth header
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const userInfoStr = localStorage.getItem('userInfo');
    console.log('API Request - userInfo exists:', !!userInfoStr);
    if (userInfoStr) {
        const userInfo = JSON.parse(userInfoStr);
        if (userInfo?.token) {
            config.headers.Authorization = `Bearer ${userInfo.token}`;
            console.log('API Request - Token added');
        }
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('userInfo');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ============ Dashboard API ============
export const dashboardAPI = {
    getOverview: () => api.get('/dashboard'),
    getAnalytics: (months = 6) => api.get(`/dashboard/analytics?months=${months}`)
};

// ============ Expense API ============
export const expenseAPI = {
    getAll: () => api.get('/expenses'),
    create: (data) => api.post('/expenses', data),
    delete: (id) => api.delete(`/expenses/${id}`),
    getAverageMonthly: () => api.get('/expenses/average-monthly'),
    getStats: (year, month) => api.get('/expenses/stats', { params: { year, month } }),
    getRanking: (days = 30) => api.get('/expenses/ranking', { params: { days } })
};

// ============ Income API ============
export const incomeAPI = {
    getAll: (params = {}) => api.get('/income', { params }),
    create: (data) => api.post('/income', data),
    delete: (id) => api.delete(`/income/${id}`),
    getStats: (year) => api.get('/income/stats', { params: { year } }),
    getTrends: (months = 12) => api.get(`/income/trends?months=${months}`)
};

// ============ Budget API ============
export const budgetAPI = {
    getAll: () => api.get('/budgets'),
    create: (data) => api.post('/budgets', data),
    update: (id, data) => api.put(`/budgets/${id}`, data),
    delete: (id) => api.delete(`/budgets/${id}`),
    getStatus: () => api.get('/budgets/status')
};

// ============ Investment API ============
export const investmentAPI = {
    getAll: () => api.get('/investments'),
    create: (data) => api.post('/investments', data),
    update: (id, data) => api.put(`/investments/${id}`, data),
    delete: (id) => api.delete(`/investments/${id}`),
    getPortfolioSummary: () => api.get('/investments/portfolio'),
    getPerformance: (months = 12) => api.get(`/investments/performance?months=${months}`)
};

// ============ Debt API ============
export const debtAPI = {
    getAll: () => api.get('/debts'),
    create: (data) => api.post('/debts', data),
    update: (id, data) => api.put(`/debts/${id}`, data),
    delete: (id) => api.delete(`/debts/${id}`),
    makePayment: (id, data) => api.post(`/debts/${id}/payment`, data),
    getSummary: () => api.get('/debts/summary'),
    getSchedule: (months = 12) => api.get(`/debts/schedule?months=${months}`)
};

// ============ Goals API ============
export const goalAPI = {
    getAll: () => api.get('/goals'),
    create: (data) => api.post('/goals', data),
    update: (id, data) => api.put(`/goals/${id}`, data),
    delete: (id) => api.delete(`/goals/${id}`),
    addContribution: (id, data) => api.post(`/goals/${id}/contribute`, data),
    getSummary: () => api.get('/goals/summary'),
    getProgress: () => api.get('/goals/progress')
};

// ============ User API ============
export const userAPI = {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (data) => api.put('/users/profile', data),
    getFinancialSettings: () => api.get('/users/financial-settings'),
    updateFinancialSettings: (data) => api.put('/users/financial-settings', data),
    addIncome: (data) => api.post('/users/add-income', data)
};

// ============ AI API ============
export const aiAPI = {
    chat: (message) => api.post('/ai/chat', { message }),
    getInsights: () => api.get('/ai/insights'),
    getAdvice: (topic) => api.get(`/ai/advice?topic=${topic}`)
};

// ============ Autopay API ============
export const autopayAPI = {
    getAll: () => api.get('/autopay'),
    create: (data) => api.post('/autopay', data),
    update: (id, data) => api.put(`/autopay/${id}`, data),
    delete: (id) => api.delete(`/autopay/${id}`)
};

export default api;
