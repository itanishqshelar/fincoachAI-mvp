import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AddExpenseModal from '../components/AddExpenseModal';
import { dashboardAPI, expenseAPI, investmentAPI, debtAPI, goalAPI } from '../services/api';
import {
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Area,
    AreaChart,
} from 'recharts';

// Icon Components
const LogoIcon = () => (
    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const PlusIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);

const SearchIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const CurrencyIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const DashboardIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const ChatIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
);

const BudgetIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
);

const IncomeIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ExpenseIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

const InvestmentIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
);

const DebtIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
);

const GoalsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
);

const SettingsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const LogoutIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const HelpIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ChevronIcon = ({ isOpen }) => (
    <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [financials, setFinancials] = useState({ balance: 0, monthlyIncome: 0, currency: 'INR' });
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return monthNames[new Date().getMonth()];
    });
    const [dashboardData, setDashboardData] = useState(null);
    const [investmentsSummary, setInvestmentsSummary] = useState(null);
    const [debtsSummary, setDebtsSummary] = useState(null);
    const [goalsSummary, setGoalsSummary] = useState(null);

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    // Fetch Data
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);

            // Process autopays first (don't block main data fetch if it fails)
            try {
                await axios.post('http://localhost:5000/api/autopay/process', {}, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
            } catch (autopayError) {
                console.log('Autopay process skipped:', autopayError.message);
            }

            const [dashRes, expenseRes, finRes, investRes, debtRes, goalRes] = await Promise.all([
                dashboardAPI.getOverview(),
                expenseAPI.getAll(),
                axios.get('http://localhost:5000/api/users/financial-settings', {
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
                investmentAPI.getPortfolioSummary(),
                debtAPI.getSummary(),
                goalAPI.getSummary()
            ]);
            
            console.log('Dashboard API Response:', dashRes.data);
            console.log('Investments API Response:', investRes.data);
            console.log('Debts API Response:', debtRes.data);
            console.log('Goals API Response:', goalRes.data);
            
            setDashboardData(dashRes.data);
            setExpenses(expenseRes.data);
            setFinancials(finRes.data);
            setInvestmentsSummary(investRes.data);
            setDebtsSummary(debtRes.data);
            setGoalsSummary(goalRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            console.error('Error details:', error.response?.data);
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user, fetchData]);

    // Generate income expense data from dashboard
    const incomeExpenseData = useMemo(() => {
        if (dashboardData?.monthlyTrends && dashboardData.monthlyTrends.length > 0) {
            // Merge income and expense trends
            const trendMap = {};
            dashboardData.monthlyTrends.forEach(t => {
                trendMap[t.month] = { expenses: t.expenses || 0, income: 0 };
            });
            if (dashboardData?.incomeTrends) {
                dashboardData.incomeTrends.forEach(t => {
                    if (!trendMap[t.month]) trendMap[t.month] = { expenses: 0, income: 0 };
                    trendMap[t.month].income = t.income || 0;
                });
            }
            return Object.entries(trendMap)
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([key, val]) => ({
                    month: months[parseInt(key.split('-')[1]) - 1] || key,
                    income: val.income,
                    expenses: val.expenses
                }));
        }
        // Return empty data - no placeholders
        return months.map(month => ({ month, income: 0, expenses: 0 }));
    }, [dashboardData]);

    // Investment pie data
    const investmentsData = useMemo(() => {
        if (investmentsSummary?.byType && investmentsSummary.byType.length > 0 && investmentsSummary.totalCurrentValue > 0) {
            const colors = ['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#06B6D4', '#6366F1'];
            return investmentsSummary.byType.map((inv, index) => ({
                name: inv.type,
                value: Math.round((inv.value / investmentsSummary.totalCurrentValue) * 100) || 0,
                color: colors[index % colors.length]
            }));
        }
        // Return empty array - no fake placeholder data
        return [];
    }, [investmentsSummary]);

    // Debts data
    const debtsData = useMemo(() => {
        if (debtsSummary?.byType && debtsSummary.byType.length > 0) {
            const colors = ['#06B6D4', '#8B5CF6', '#F97316', '#EF4444', '#10B981'];
            const total = debtsSummary.byType.reduce((sum, d) => sum + (d.balance || 0), 0);
            if (total === 0) return [];
            return debtsSummary.byType.map((debt, index) => ({
                name: debt.type,
                value: Math.round(((debt.balance || 0) / total) * 100) || 0,
                color: colors[index % colors.length]
            }));
        }
        // Return empty array - no fake placeholder data
        return [];
    }, [debtsSummary]);

    // Goals data
    const goalsData = useMemo(() => {
        if (goalsSummary?.distribution && goalsSummary.distribution.length > 0) {
            const colors = ['#EF4444', '#F97316', '#EAB308', '#10B981'];
            return goalsSummary.distribution.slice(0, 4).map((goal, index) => ({
                name: goal.name,
                value: parseFloat(goal.progress) || Math.round((goal.current / goal.value) * 100) || 0,
                color: goal.color || colors[index % colors.length]
            }));
        }
        // Return empty array - no fake placeholder data
        return [];
    }, [goalsSummary]);

    // Budget data (used budget percentage)
    const budgetUsedPercent = useMemo(() => {
        if (dashboardData?.budgetStatus && dashboardData.budgetStatus.length > 0) {
            const totalLimit = dashboardData.budgetStatus.reduce((sum, b) => sum + b.limit, 0);
            const totalSpent = dashboardData.budgetStatus.reduce((sum, b) => sum + b.spent, 0);
            return totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
        }
        return 0;
    }, [dashboardData]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Calculate Totals from API data
    const totalSpending = useMemo(() => 
        expenses.reduce((acc, item) => acc + item.amount, 0), 
        [expenses]
    );
    
    const totalBalance = dashboardData?.balance || financials.balance || 0;
    const totalIncome = dashboardData?.monthlyIncome || financials.monthlyIncome || 0;
    const monthlyExpenses = dashboardData?.monthlyExpenses || 0;
    const totalInvestments = investmentsSummary?.totalCurrentValue || 0;
    const totalDebts = debtsSummary?.totalDebt || 0;
    const savingsGoalPercent = parseFloat(goalsSummary?.overallProgress) || 30;

    // Debug logging
    console.log('=== DASHBOARD DATA DEBUG ===');
    console.log('dashboardData:', dashboardData);
    console.log('totalBalance:', totalBalance);
    console.log('totalIncome:', totalIncome);
    console.log('monthlyExpenses:', monthlyExpenses);
    console.log('totalInvestments:', totalInvestments);
    console.log('totalDebts:', totalDebts);
    console.log('investmentsSummary:', investmentsSummary);
    console.log('debtsSummary:', debtsSummary);

    // Calculate savings ratio (what percentage of income is saved after expenses)
    // Uses monthly income and monthly expenses for accurate ratio
    const incomeRatio = totalIncome > 0 ? Math.max(Math.round(((totalIncome - monthlyExpenses) / totalIncome) * 100), 0) : 0;

    // Prepare Chart Data
    const categoryData = useMemo(() => expenses.reduce((acc, item) => {
        const existing = acc.find((i) => i.name === item.category);
        if (existing) {
            existing.value += item.amount;
        } else {
            acc.push({ name: item.category, value: item.amount });
        }
        return acc;
    }, []), [expenses]);

    // Filter expenses based on search query
    const filteredExpenses = useMemo(() => {
        if (!searchQuery.trim()) return expenses;
        const query = searchQuery.toLowerCase();
        return expenses.filter(expense => 
            expense.title.toLowerCase().includes(query) ||
            expense.category.toLowerCase().includes(query)
        );
    }, [expenses, searchQuery]);

    const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

    // Circular Progress Component
    const CircularProgress = ({ percent, size = 120, strokeWidth = 10, color = '#F97316', label, sublabel }) => {
        const radius = (size - strokeWidth) / 2;
        const circumference = radius * 2 * Math.PI;
        const offset = circumference - (percent / 100) * circumference;
        
        return (
            <div className="relative inline-flex items-center justify-center">
                <svg width={size} height={size} className="transform -rotate-90">
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#E5E7EB"
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={color}
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-gray-800">{percent}%</span>
                    {label && <span className="text-xs text-gray-500">{label}</span>}
                </div>
            </div>
        );
    };

    // Semi-circular gauge for ratio
    const RatioGauge = ({ percent, size = 140 }) => {
        const strokeWidth = 12;
        const radius = (size - strokeWidth) / 2;
        const circumference = radius * Math.PI;
        const offset = circumference - (percent / 100) * circumference;
        
        return (
            <div className="relative inline-flex flex-col items-center">
                <svg width={size} height={size / 2 + 20} className="overflow-visible">
                    <defs>
                        <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#EF4444" />
                            <stop offset="50%" stopColor="#F97316" />
                            <stop offset="100%" stopColor="#F59E0B" />
                        </linearGradient>
                    </defs>
                    <path
                        d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
                        stroke="#E5E7EB"
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    <path
                        d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
                        stroke="url(#gaugeGradient)"
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute top-8 flex flex-col items-center">
                    <span className="text-xs text-gray-400">Income</span>
                    <span className="text-3xl font-bold text-gray-800">{percent}%</span>
                </div>
            </div>
        );
    };

    // Concentric rings for financial goals
    const GoalsRings = ({ goals }) => {
        return (
            <div className="relative w-32 h-32">
                {goals.map((goal, index) => {
                    const size = 128 - index * 24;
                    const radius = (size - 8) / 2;
                    const circumference = radius * 2 * Math.PI;
                    const offset = circumference - (goal.value / 100) * circumference;
                    
                    return (
                        <svg
                            key={index}
                            width={size}
                            height={size}
                            className="absolute transform -rotate-90"
                            style={{ top: (128 - size) / 2, left: (128 - size) / 2 }}
                        >
                            <circle
                                cx={size / 2}
                                cy={size / 2}
                                r={radius}
                                stroke="#F3F4F6"
                                strokeWidth={6}
                                fill="none"
                            />
                            <circle
                                cx={size / 2}
                                cy={size / 2}
                                r={radius}
                                stroke={goal.color}
                                strokeWidth={6}
                                fill="none"
                                strokeDasharray={circumference}
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                            />
                        </svg>
                    );
                })}
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-gray-800">{savingsGoalPercent}%</span>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 text-gray-800 flex flex-col">
            <AddExpenseModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onExpenseAdded={fetchData}
            />

            {/* Header - Full Width */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50 shadow-sm">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <LogoIcon />
                        <h1 className="text-xl font-bold text-blue-600">FinCoachAI</h1>
                    </div>

                    {/* Title & Date */}
                    <div className="flex-1 flex justify-center">
                        <div className="text-center">
                            <h2 className="text-xl font-bold text-gray-800">Personal Finance Dashboard</h2>
                        </div>
                    </div>

                    {/* Right: Date & Add Button & Profile */}
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">
                            Today: {new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}
                        </span>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md hover:shadow-lg"
                            title="Add Expense"
                        >
                            <PlusIcon />
                        </button>

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-all"
                            >
                                <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <ChevronIcon isOpen={isProfileOpen} />
                            </button>

                            {isProfileOpen && (
                                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden z-50">
                                    <button
                                        onClick={() => { setIsProfileOpen(false); navigate('/settings'); }}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 transition-all"
                                    >
                                        <SettingsIcon />
                                        Settings
                                    </button>
                                    <button
                                        onClick={() => { setIsProfileOpen(false); }}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 transition-all"
                                    >
                                        <HelpIcon />
                                        Help / Support
                                    </button>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-all border-t border-gray-100"
                                    >
                                        <LogoutIcon />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Content Area with Sidebar */}
            <div className="flex flex-1">
                {/* Sidebar */}
                <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
                    {/* Navigation */}
                    <nav className="flex-1 p-4">
                        <ul className="space-y-1">
                            <li>
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium transition-all">
                                    <DashboardIcon />
                                    Dashboard
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate('/budgeting')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <BudgetIcon />
                                    Budgeting
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate('/income')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <IncomeIcon />
                                    Income
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate('/expenses')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <ExpenseIcon />
                                    Expenses
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate('/investments')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <InvestmentIcon />
                                    Investments
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate('/debts')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <DebtIcon />
                                    Debts
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate('/financial-goals')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <GoalsIcon />
                                    Financial Goals
                                </button>
                            </li>
                            <li className="pt-4 border-t border-gray-100 mt-4">
                                <button
                                    onClick={() => navigate('/chat')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <ChatIcon />
                                    AI Coach
                                </button>
                            </li>
                        </ul>
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-6 overflow-y-auto">
                    {/* Month Selector */}
                    <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
                        {months.map((month) => (
                            <button
                                key={month}
                                onClick={() => setSelectedMonth(month)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                                    selectedMonth === month
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                }`}
                            >
                                {month}
                            </button>
                        ))}
                    </div>

                    {/* Top Row: Income & Expenses Chart + Ratio + Card */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                        {/* Income & Expenses Chart */}
                        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Income & Expenses</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={incomeExpenseData}>
                                        <defs>
                                            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#F97316" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                                            </linearGradient>
                                            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B7280' }} />
                                        <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: 'white', 
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '12px',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }}
                                        />
                                        <Area type="monotone" dataKey="income" stroke="#F97316" strokeWidth={3} fill="url(#incomeGradient)" dot={{ fill: '#F97316', strokeWidth: 2 }} />
                                        <Area type="monotone" dataKey="expenses" stroke="#8B5CF6" strokeWidth={3} fill="url(#expenseGradient)" dot={{ fill: '#8B5CF6', strokeWidth: 2 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex items-center gap-6 mt-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                                    <span className="text-sm text-gray-600">Income</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                                    <span className="text-sm text-gray-600">Expenses</span>
                                </div>
                            </div>
                        </div>

                        {/* Ratio Income */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Ratio Income</h3>
                            <RatioGauge percent={incomeRatio} />
                            <p className="text-2xl font-bold text-gray-800 mt-2">₹{totalIncome.toLocaleString('en-IN')}</p>
                        </div>

                        {/* Premium Card Panel */}
                        <div className="lg:col-span-3 bg-gradient-to-br from-violet-600 to-purple-700 p-6 rounded-2xl shadow-lg text-white">
                            <div className="flex justify-between items-start mb-8">
                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                        <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                                        <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" strokeWidth="2"/>
                                    </svg>
                                </div>
                                <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full"></div>
                            </div>
                            <p className="text-lg tracking-widest mb-6 font-mono">1234 .... .... 5678</p>
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-xs text-white/70">Balance</p>
                                    <p className="text-2xl font-bold">₹{totalBalance.toLocaleString('en-IN')}</p>
                                </div>
                                <div className="flex gap-1">
                                    <div className="w-6 h-6 bg-red-500 rounded-full opacity-80"></div>
                                    <div className="w-6 h-6 bg-yellow-500 rounded-full opacity-80 -ml-3"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Second Row: Budget Plan, Investments, Debts, Financial Goals */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                        {/* Budget Plan */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Budget Plan</h3>
                            <div className="flex items-center justify-center">
                                <CircularProgress percent={budgetUsedPercent} size={140} strokeWidth={14} color="#F97316" />
                            </div>
                            <p className="text-center text-sm text-gray-500 mt-3">Used Budget</p>
                        </div>

                        {/* Investments */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Investments</h3>
                                <span className="text-lg font-bold text-green-600">₹{totalInvestments.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={investmentsData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={25}
                                            outerRadius={50}
                                            dataKey="value"
                                            startAngle={90}
                                            endAngle={-270}
                                        >
                                            {investmentsData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {investmentsData.map((item, index) => (
                                    <div key={index} className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-xs text-gray-500">{item.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Financial Goals */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Financial Goals</h3>
                            <div className="flex items-center gap-4">
                                <GoalsRings goals={goalsData} />
                                <div className="space-y-1">
                                    {goalsData.map((goal, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: goal.color }}></div>
                                            <span className="text-xs text-gray-500">{goal.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Total Values Panel */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Total Values</h3>
                                <span className="text-sm text-gray-500">Balance</span>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                                            <span className="text-orange-500 text-sm">📊</span>
                                        </div>
                                        <span className="text-sm text-gray-600">Budgeting</span>
                                    </div>
                                    <span className="text-sm font-semibold text-green-600">₹{totalIncome.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                            <span className="text-blue-500 text-sm">💰</span>
                                        </div>
                                        <span className="text-sm text-gray-600">Income</span>
                                    </div>
                                    <span className="text-sm font-semibold text-green-600">₹{totalIncome.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                            <span className="text-purple-500 text-sm">🛒</span>
                                        </div>
                                        <span className="text-sm text-gray-600">Expenses</span>
                                    </div>
                                    <span className="text-sm font-semibold text-red-500">₹{totalSpending.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                            <span className="text-green-500 text-sm">📈</span>
                                        </div>
                                        <span className="text-sm text-gray-600">Investments</span>
                                    </div>
                                    <span className="text-sm font-semibold text-green-600">₹{totalInvestments.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                                            <span className="text-red-500 text-sm">💳</span>
                                        </div>
                                        <span className="text-sm text-gray-600">Debts</span>
                                    </div>
                                    <span className="text-sm font-semibold text-red-500">₹{totalDebts.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Third Row: Debts + Recent Transactions */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Debts */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Debts</h3>
                                <span className="text-lg font-bold text-red-500">₹{totalDebts.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="space-y-3">
                                {debtsData.map((debt, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${debt.color}20` }}>
                                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: debt.color }}></div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-sm text-gray-700">{debt.name}</span>
                                                <span className="text-sm font-medium text-gray-800">{debt.value}%</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-2">
                                                <div 
                                                    className="h-2 rounded-full transition-all" 
                                                    style={{ width: `${debt.value}%`, backgroundColor: debt.color }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Transactions */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Recent Transactions</h3>
                                <button 
                                    onClick={() => setIsModalOpen(true)}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                                >
                                    <PlusIcon />
                                    Add New
                                </button>
                            </div>
                            <div className="space-y-3 max-h-64 overflow-y-auto">
                                {filteredExpenses.slice(0, 5).map((expense) => (
                                    <div key={expense._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                                                <CurrencyIcon />
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-800">{expense.title}</h4>
                                                <p className="text-gray-500 text-xs">{new Date(expense.date).toLocaleDateString('en-IN')}</p>
                                            </div>
                                        </div>
                                        <span className="text-red-500 font-semibold">-₹{expense.amount.toLocaleString('en-IN')}</span>
                                    </div>
                                ))}
                                {filteredExpenses.length === 0 && (
                                    <p className="text-gray-400 text-center py-8">No transactions found.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
