import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
    dashboardAPI, 
    expenseAPI, 
    incomeAPI, 
    budgetAPI, 
    investmentAPI, 
    debtAPI, 
    goalsAPI,
    userAPI 
} from '../services/api';

// Generic data fetching hook
export const useApiData = (apiCall, dependencies = []) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    const fetchData = useCallback(async () => {
        if (!user) return;
        
        try {
            setLoading(true);
            const response = await apiCall();
            setData(response.data);
            setError(null);
        } catch (err) {
            console.error('API Error:', err);
            setError(err.response?.data?.message || 'Failed to fetch data');
        } finally {
            setLoading(false);
        }
    }, [user, apiCall]);

    useEffect(() => {
        fetchData();
    }, [fetchData, ...dependencies]);

    return { data, loading, error, refetch: fetchData };
};

// Dashboard Hook
export const useDashboard = () => {
    const { data, loading, error, refetch } = useApiData(dashboardAPI.getDashboardData);
    return { dashboardData: data, loading, error, refetch };
};

// Expenses Hook
export const useExpenses = () => {
    const { data, loading, error, refetch } = useApiData(expenseAPI.getAll);
    
    const createExpense = async (expenseData) => {
        try {
            await expenseAPI.create(expenseData);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    const deleteExpense = async (id) => {
        try {
            await expenseAPI.delete(id);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    return { expenses: data || [], loading, error, refetch, createExpense, deleteExpense };
};

// Income Hook
export const useIncome = () => {
    const { data, loading, error, refetch } = useApiData(incomeAPI.getAll);
    const [stats, setStats] = useState(null);
    const [trends, setTrends] = useState([]);
    const { user } = useAuth();

    useEffect(() => {
        const fetchStats = async () => {
            if (!user) return;
            try {
                const [statsRes, trendsRes] = await Promise.all([
                    incomeAPI.getStats(),
                    incomeAPI.getTrends()
                ]);
                setStats(statsRes.data);
                setTrends(trendsRes.data);
            } catch (err) {
                console.error('Error fetching income stats:', err);
            }
        };
        fetchStats();
    }, [user]);

    const createIncome = async (incomeData) => {
        try {
            await incomeAPI.create(incomeData);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    return { income: data || [], stats, trends, loading, error, refetch, createIncome };
};

// Budget Hook
export const useBudgets = () => {
    const { data, loading, error, refetch } = useApiData(budgetAPI.getStatus);
    
    const createBudget = async (budgetData) => {
        try {
            await budgetAPI.create(budgetData);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    return { budgets: data || [], loading, error, refetch, createBudget };
};

// Investment Hook
export const useInvestments = () => {
    const { data, loading, error, refetch } = useApiData(investmentAPI.getAll);
    const [portfolio, setPortfolio] = useState(null);
    const [performance, setPerformance] = useState([]);
    const { user } = useAuth();

    useEffect(() => {
        const fetchPortfolio = async () => {
            if (!user) return;
            try {
                const [portfolioRes, performanceRes] = await Promise.all([
                    investmentAPI.getPortfolio(),
                    investmentAPI.getPerformance()
                ]);
                setPortfolio(portfolioRes.data);
                setPerformance(performanceRes.data);
            } catch (err) {
                console.error('Error fetching portfolio:', err);
            }
        };
        fetchPortfolio();
    }, [user]);

    return { 
        investments: data || [], 
        portfolio, 
        performance, 
        loading, 
        error, 
        refetch 
    };
};

// Debt Hook
export const useDebts = () => {
    const { data, loading, error, refetch } = useApiData(debtAPI.getAll);
    const [summary, setSummary] = useState(null);
    const [schedule, setSchedule] = useState([]);
    const { user } = useAuth();

    useEffect(() => {
        const fetchDebtData = async () => {
            if (!user) return;
            try {
                const [summaryRes, scheduleRes] = await Promise.all([
                    debtAPI.getSummary(),
                    debtAPI.getSchedule()
                ]);
                setSummary(summaryRes.data);
                setSchedule(scheduleRes.data);
            } catch (err) {
                console.error('Error fetching debt data:', err);
            }
        };
        fetchDebtData();
    }, [user]);

    const makePayment = async (debtId, paymentData) => {
        try {
            await debtAPI.makePayment(debtId, paymentData);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    return { 
        debts: data || [], 
        summary, 
        schedule, 
        loading, 
        error, 
        refetch, 
        makePayment 
    };
};

// Goals Hook
export const useGoals = () => {
    const { data, loading, error, refetch } = useApiData(goalsAPI.getAll);
    const [summary, setSummary] = useState(null);
    const [monthlyPlan, setMonthlyPlan] = useState(null);
    const [management, setManagement] = useState([]);
    const { user } = useAuth();

    useEffect(() => {
        const fetchGoalData = async () => {
            if (!user) return;
            try {
                const [summaryRes, planRes, managementRes] = await Promise.all([
                    goalsAPI.getSummary(),
                    goalsAPI.getMonthlyPlan(),
                    goalsAPI.getManagement()
                ]);
                setSummary(summaryRes.data);
                setMonthlyPlan(planRes.data);
                setManagement(managementRes.data);
            } catch (err) {
                console.error('Error fetching goal data:', err);
            }
        };
        fetchGoalData();
    }, [user]);

    const createGoal = async (goalData) => {
        try {
            await goalsAPI.create(goalData);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    const addContribution = async (goalId, contributionData) => {
        try {
            await goalsAPI.addContribution(goalId, contributionData);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    return { 
        goals: data || [], 
        summary, 
        monthlyPlan, 
        management,
        loading, 
        error, 
        refetch,
        createGoal,
        addContribution
    };
};

// User/Financial Settings Hook
export const useFinancialSettings = () => {
    const { data, loading, error, refetch } = useApiData(userAPI.getFinancialSettings);
    
    const updateSettings = async (settings) => {
        try {
            await userAPI.updateFinancialSettings(settings);
            refetch();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message };
        }
    };

    return { settings: data, loading, error, refetch, updateSettings };
};

// Format currency helper
export const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

// Format large numbers
export const formatNumber = (num) => {
    if (num >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (num >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
};

// Get month name
export const getMonthName = (monthNumber) => {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return months[monthNumber - 1] || '';
};
