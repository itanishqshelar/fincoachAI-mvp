import { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { dashboardAPI, incomeAPI, expenseAPI, budgetAPI } from '../services/api';
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Line,
    ComposedChart,
} from 'recharts';

// Icon Components
const LogoIcon = () => (
    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

const ChevronLeftIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
);

const ChevronRightIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);

const Budgeting = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState('NOVEMBER');
    const [calendarDate, setCalendarDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState(null);
    const [incomeStats, setIncomeStats] = useState(null);
    const [expenseStats, setExpenseStats] = useState(null);
    const [budgets, setBudgets] = useState([]);

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    // Fetch all data
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [dashRes, incomeRes, expenseRes, budgetRes] = await Promise.all([
                dashboardAPI.getOverview(),
                incomeAPI.getStats(),
                expenseAPI.getStats(),
                budgetAPI.getAll()
            ]);
            
            setDashboardData(dashRes.data);
            setIncomeStats(incomeRes.data);
            setExpenseStats(expenseRes.data);
            setBudgets(budgetRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching budget data:', error);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user, fetchData]);

    // Calculate totals from API data
    const totalBalance = dashboardData?.balance || 0;
    const totalIncome = dashboardData?.monthlyIncome || incomeStats?.averageMonthly || 0;
    const totalExpenses = dashboardData?.monthlyExpenses || 0;
    
    // Budget used percentage
    const budgetUsedPercent = useMemo(() => {
        if (!dashboardData?.budgetStatus || dashboardData.budgetStatus.length === 0) return 0;
        const totalLimit = dashboardData.budgetStatus.reduce((sum, b) => sum + b.limit, 0);
        const totalSpent = dashboardData.budgetStatus.reduce((sum, b) => sum + b.spent, 0);
        return totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
    }, [dashboardData]);

    // Budget Plan Data (Donut Chart) - shows what percentage of income is spent
    const budgetPlanData = useMemo(() => {
        // Calculate expenses as percentage of income (spending rate)
        const spentPercent = totalIncome > 0 
            ? Math.min(Math.round((totalExpenses / totalIncome) * 100), 100)
            : 0;
        const savedPercent = Math.max(100 - spentPercent, 0);
        
        return [
            { name: 'Saved', value: savedPercent, color: '#10B981' },
            { name: 'Spent', value: spentPercent, color: '#8B5CF6' },
        ];
    }, [totalIncome, totalExpenses]);

    // Income breakdown from API
    const incomeData = useMemo(() => {
        const total = totalIncome;
        // Savings rate: what percentage of income is saved (income - expenses) / income
        const savingsRate = totalIncome > 0 
            ? Math.max(Math.round(((totalIncome - totalExpenses) / totalIncome) * 100), 0)
            : 0;
        
        // Get category breakdown from incomeStats
        // IMPORTANT: categoryBreakdown contains all-time totals, so we must use the sum of category totals
        // as the denominator, NOT monthly income
        const allCategories = incomeStats?.categoryBreakdown || [];
        const categoryTotal = allCategories.reduce((sum, cat) => sum + (cat.total || 0), 0);
        
        const breakdown = allCategories.slice(0, 3).map((cat, idx) => {
            const colors = ['#F97316', '#EF4444', '#9CA3AF'];
            const catTotal = cat.total || 0;
            return {
                name: cat._id || 'Other',
                amount: catTotal,
                // Calculate percentage of this category relative to total of all income categories
                percent: categoryTotal > 0 ? Math.round((catTotal / categoryTotal) * 100) : 0,
                color: colors[idx % colors.length]
            };
        });
        
        return { total, percentage: savingsRate, breakdown };
    }, [totalIncome, totalExpenses, incomeStats]);

    // Expenses breakdown from API
    const expensesData = useMemo(() => {
        const total = totalExpenses;
        // Spending rate: what percentage of income is spent on expenses
        const spendingRate = totalIncome > 0 
            ? Math.min(Math.round((totalExpenses / totalIncome) * 100), 100)
            : 0;
        
        // Get category breakdown from dashboardData (already filtered to current month)
        const allCategories = dashboardData?.expensesByCategory || [];
        const categoryTotal = allCategories.reduce((sum, cat) => sum + (cat.total || 0), 0);
        
        const breakdown = allCategories.slice(0, 3).map((cat, idx) => {
            const colors = ['#3B82F6', '#8B5CF6', '#9CA3AF'];
            const catTotal = cat.total || 0;
            return {
                name: cat._id || 'Other',
                amount: catTotal,
                // Calculate percentage of this category relative to total expenses
                percent: categoryTotal > 0 ? Math.round((catTotal / categoryTotal) * 100) : 0,
                color: colors[idx % colors.length]
            };
        });
        
        return { total, percentage: spendingRate, breakdown };
    }, [totalExpenses, totalIncome, dashboardData]);

    // Daily budget data for bar chart - generate based on month
    const dailyBudgetData = useMemo(() => {
        const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
        return Array.from({ length: daysInMonth }, (_, i) => ({
            day: i + 1,
            budget: Math.floor(Math.random() * 600) + 400,
            trend: Math.floor(Math.random() * 200) + 700,
        }));
    }, []);

    // Ratio Budget Data - shows savings vs spending as percentage of income
    const ratioBudgetData = useMemo(() => {
        // Savings rate: what's left after expenses
        const savingsRate = totalIncome > 0 
            ? Math.max(Math.round(((totalIncome - totalExpenses) / totalIncome) * 100), 0)
            : 0;
        const spendingRate = 100 - savingsRate;
        return [
            { name: 'Savings', value: savingsRate, color: '#3B82F6' },
            { name: 'Spending', value: spendingRate, color: '#E5E7EB' },
        ];
    }, [totalIncome, totalExpenses]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Calendar helpers
    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();
        return { daysInMonth, startingDay };
    };

    const { daysInMonth, startingDay } = getDaysInMonth(calendarDate);

    const prevMonth = () => {
        setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1));
    };

    const renderCalendarDays = () => {
        const days = [];
        const today = new Date();
        
        // Empty cells for days before the first day of the month
        for (let i = 0; i < startingDay; i++) {
            days.push(<div key={`empty-${i}`} className="w-8 h-8"></div>);
        }
        
        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const isToday = 
                day === today.getDate() && 
                calendarDate.getMonth() === today.getMonth() && 
                calendarDate.getFullYear() === today.getFullYear();
            
            days.push(
                <div
                    key={day}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm cursor-pointer transition-all
                        ${isToday 
                            ? 'bg-blue-600 text-white font-semibold' 
                            : 'text-gray-600 hover:bg-blue-50'
                        }`}
                >
                    {day}
                </div>
            );
        }
        
        return days;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 text-gray-800 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50 shadow-sm">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <LogoIcon />
                        <h1 className="text-xl font-bold text-blue-600">FinCoachAI</h1>
                    </div>

                    <div className="flex-1 flex justify-center">
                        <h2 className="text-xl font-bold text-gray-800">Budget Planning</h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">
                            Today: {new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}
                        </span>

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

            <div className="flex flex-1">
                {/* Sidebar */}
                <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
                    <nav className="flex-1 p-4">
                        <ul className="space-y-1">
                            <li>
                                <button 
                                    onClick={() => navigate('/dashboard')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <DashboardIcon />
                                    Dashboard
                                </button>
                            </li>
                            <li>
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium transition-all">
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

                    {/* Top Row: Budget Plan + Income/Expenses + Card + Calendar */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                        {/* Budget Plan with Donut Chart */}
                        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Budget Plan</h3>
                            <div className="flex items-start gap-6">
                                {/* Donut Chart */}
                                <div className="relative">
                                    <div className="w-48 h-48">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={budgetPlanData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={50}
                                                    outerRadius={80}
                                                    dataKey="value"
                                                    startAngle={90}
                                                    endAngle={-270}
                                                >
                                                    {budgetPlanData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-xs text-gray-400">Used Budget</span>
                                        <span className="text-2xl font-bold text-gray-800">{budgetUsedPercent}%</span>
                                    </div>
                                </div>

                                {/* Income & Expenses Breakdown */}
                                <div className="flex-1 space-y-4">
                                    {/* Income Section */}
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-semibold text-green-600">Income</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-bold text-gray-800">₹{incomeData.total.toLocaleString('en-IN')}</span>
                                                <span className="text-sm font-semibold text-green-600">{incomeData.percentage}%</span>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            {incomeData.breakdown.map((item, index) => (
                                                <div key={index} className="flex items-center justify-between text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                        <span className="text-gray-600">{item.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-gray-700">₹{item.amount.toLocaleString('en-IN')}</span>
                                                        <span className="text-gray-500 w-8 text-right">{item.percent}%</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Expenses Section */}
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-semibold text-purple-600">Expenses</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-bold text-gray-800">₹{expensesData.total.toLocaleString('en-IN')}</span>
                                                <span className="text-sm font-semibold text-purple-600">{expensesData.percentage}%</span>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            {expensesData.breakdown.map((item, index) => (
                                                <div key={index} className="flex items-center justify-between text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                        <span className="text-gray-600">{item.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-gray-700">₹{item.amount.toLocaleString('en-IN')}</span>
                                                        <span className="text-gray-500 w-8 text-right">{item.percent}%</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side Panels */}
                        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Premium Card Panel */}
                            <div className="bg-gradient-to-br from-violet-600 to-purple-700 p-6 rounded-2xl shadow-lg text-white">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                            <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                                            <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" strokeWidth="2"/>
                                        </svg>
                                    </div>
                                    <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full"></div>
                                </div>
                                <p className="text-lg tracking-widest mb-8 font-mono">1234 .... .... 5678</p>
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

                            {/* Calendar Panel */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-gray-800">Calendar</h3>
                                    <div className="flex items-center gap-2">
                                        <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                            <ChevronLeftIcon />
                                        </button>
                                        <span className="text-sm font-medium text-gray-700 min-w-[100px] text-center">
                                            {fullMonths[calendarDate.getMonth()]} {calendarDate.getFullYear()}
                                        </span>
                                        <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                            <ChevronRightIcon />
                                        </button>
                                    </div>
                                </div>
                                
                                {/* Day headers */}
                                <div className="grid grid-cols-7 gap-1 mb-2">
                                    {['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].map((day, index) => (
                                        <div key={day} className={`w-8 h-8 flex items-center justify-center text-xs font-medium ${index === 0 ? 'text-blue-600' : index === 6 ? 'text-blue-600' : 'text-gray-500'}`}>
                                            {day}
                                        </div>
                                    ))}
                                </div>
                                
                                {/* Calendar days */}
                                <div className="grid grid-cols-7 gap-1">
                                    {renderCalendarDays()}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Row: Used Budget Chart + Total + Ratio */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Used Budget Bar Chart */}
                        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Used Budget</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={dailyBudgetData}>
                                        <defs>
                                            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#06B6D4" />
                                                <stop offset="100%" stopColor="#0891B2" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                                        <XAxis 
                                            dataKey="day" 
                                            tick={{ fontSize: 10, fill: '#9CA3AF' }} 
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis 
                                            tick={{ fontSize: 10, fill: '#9CA3AF' }} 
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: 'white', 
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '12px',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }}
                                        />
                                        <Bar 
                                            dataKey="budget" 
                                            fill="url(#barGradient)" 
                                            radius={[4, 4, 0, 0]}
                                            barSize={12}
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="trend" 
                                            stroke="#F5F5F5" 
                                            strokeWidth={2}
                                            dot={false}
                                        />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Total & Ratio Budget */}
                        <div className="lg:col-span-5 grid grid-cols-2 gap-6">
                            {/* Total Panel */}
                            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Total</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                        <div>
                                            <p className="text-xs text-gray-500">Income Budget</p>
                                            <p className="text-lg font-bold text-gray-800">₹{incomeData.total.toLocaleString('en-IN')}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                                        <div>
                                            <p className="text-xs text-gray-500">Expenses Budget</p>
                                            <p className="text-lg font-bold text-gray-800">₹{expensesData.total.toLocaleString('en-IN')}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Ratio Budget */}
                            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Ratio Budget</h3>
                                <div className="flex items-center justify-center">
                                    <div className="relative w-32 h-32">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={ratioBudgetData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={35}
                                                    outerRadius={50}
                                                    dataKey="value"
                                                    startAngle={90}
                                                    endAngle={-270}
                                                >
                                                    {ratioBudgetData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <span className="text-xs text-gray-400">Savings</span>
                                            <span className="text-lg font-bold text-gray-800">{ratioBudgetData[0]?.value || 0}%</span>
                                            <span className="text-[10px] text-gray-400">{ratioBudgetData[1]?.value || 0}%</span>
                                            <span className="text-[10px] text-gray-400">Spending</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Budgeting;
