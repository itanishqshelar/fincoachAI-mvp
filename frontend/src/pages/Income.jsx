import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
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
    Legend,
} from 'recharts';
import { incomeAPI, dashboardAPI } from '../services/api';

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

const Income = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return monthNames[new Date().getMonth()];
    });
    const [calendarDate, setCalendarDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [incomeData, setIncomeData] = useState([]);
    const [incomeStats, setIncomeStats] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const sourceColors = {
        'Salary': '#8B5CF6',
        'Freelance': '#EC4899',
        'Rental': '#F59E0B',
        'Dividends': '#3B82F6',
        'Business': '#10B981',
        'Bonus': '#EF4444',
        'Other': '#6366F1'
    };

    // Fetch income data
    const fetchIncomeData = useCallback(async () => {
        try {
            setLoading(true);
            const year = new Date().getFullYear();
            
            const [incomeRes, statsRes, dashRes] = await Promise.all([
                incomeAPI.getAll(),
                incomeAPI.getStats(year),
                dashboardAPI.getOverview()
            ]);
            
            setIncomeData(incomeRes.data);
            setIncomeStats(statsRes.data);
            setDashboardData(dashRes.data);
        } catch (error) {
            console.error('Error fetching income data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchIncomeData();
    }, [fetchIncomeData]);

    // Calculate income share by source (categoryBreakdown from API)
    const incomeShareData = useMemo(() => {
        if (!incomeStats?.categoryBreakdown || incomeStats.categoryBreakdown.length === 0) return [];
        const total = incomeStats.categoryBreakdown.reduce((sum, s) => sum + (s.total || 0), 0);
        if (total === 0) return [];
        return incomeStats.categoryBreakdown.map((source, index) => ({
            name: source._id || 'Other',
            value: Math.round(((source.total || 0) / total) * 100),
            color: sourceColors[source._id] || Object.values(sourceColors)[index % Object.keys(sourceColors).length]
        }));
    }, [incomeStats]);

    // Income ranking data
    const incomeRankingData = useMemo(() => {
        if (!incomeStats?.categoryBreakdown || incomeStats.categoryBreakdown.length === 0) return [];
        const colors = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#14B8A6', '#3B82F6', '#8B5CF6'];
        return [...incomeStats.categoryBreakdown]
            .sort((a, b) => (b.total || 0) - (a.total || 0))
            .map((source, index) => ({
                name: source._id || 'Other',
                amount: Math.round(source.total || 0),
                color: colors[index % colors.length]
            }));
    }, [incomeStats]);

    // Fixed vs Non-Fixed Income (recurring vs one-time based on type field)
    const fixedVsNonFixedData = useMemo(() => {
        if (!incomeData.length) return [];
        const fixed = incomeData.filter(i => i.type === 'recurring' || i.isRecurring);
        const nonFixed = incomeData.filter(i => i.type !== 'recurring' && !i.isRecurring);
        
        const fixedByCategory = {};
        const nonFixedByCategory = {};
        
        fixed.forEach(i => {
            const key = i.category || i.source || 'Other';
            fixedByCategory[key] = (fixedByCategory[key] || 0) + (i.amount || 0);
        });
        nonFixed.forEach(i => {
            const key = i.category || i.source || 'Other';
            nonFixedByCategory[key] = (nonFixedByCategory[key] || 0) + (i.amount || 0);
        });

        return [
            { name: 'Fixed Income', ...fixedByCategory },
            { name: 'Non-Fixed Income', ...nonFixedByCategory }
        ];
    }, [incomeData]);

    // Income by days data
    const incomeByDaysData = useMemo(() => {
        const today = new Date();
        const daysData = [];
        for (let i = 1; i <= 30; i++) {
            const dayIncome = incomeData.filter(inc => {
                const incDate = new Date(inc.date);
                return incDate.getDate() === i && 
                       incDate.getMonth() === today.getMonth() && 
                       incDate.getFullYear() === today.getFullYear();
            });
            const fixed = dayIncome.filter(i => i.type === 'recurring' || i.isRecurring).reduce((sum, i) => sum + (i.amount || 0), 0);
            const nonFixed = dayIncome.filter(i => i.type !== 'recurring' && !i.isRecurring).reduce((sum, i) => sum + (i.amount || 0), 0);
            daysData.push({ day: i, fixedCost: fixed, nonFixedCost: nonFixed });
        }
        return daysData;
    }, [incomeData]);

    const totalIncome = incomeStats?.totalIncome || dashboardData?.monthlyIncome || 0;
    const totalBalance = dashboardData?.balance || user?.balance || 0;
    const fixedCostsTotal = incomeData.filter(i => i.type === 'recurring' || i.isRecurring).reduce((sum, i) => sum + (i.amount || 0), 0);
    const nonFixedCostsTotal = incomeData.filter(i => i.type !== 'recurring' && !i.isRecurring).reduce((sum, i) => sum + (i.amount || 0), 0);
    const actualTotalIncome = fixedCostsTotal + nonFixedCostsTotal;
    const incomeRatioPercent = actualTotalIncome > 0 ? Math.round((fixedCostsTotal / actualTotalIncome) * 100) : 0;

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
        
        for (let i = 0; i < startingDay; i++) {
            days.push(<div key={`empty-${i}`} className="w-8 h-8"></div>);
        }
        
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
                        <h2 className="text-xl font-bold text-gray-800">Income Overview</h2>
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
                                <button 
                                    onClick={() => navigate('/budgeting')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <BudgetIcon />
                                    Budgeting
                                </button>
                            </li>
                            <li>
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium transition-all">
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

                    {/* Top Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                        {/* Fixed vs Non-Fixed Bar Chart */}
                        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Fixed vs Non-Fixed</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={fixedVsNonFixedData} barCategoryGap="20%">
                                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                                        <XAxis 
                                            dataKey="name" 
                                            tick={{ fontSize: 11, fill: '#6B7280' }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis 
                                            tick={{ fontSize: 11, fill: '#6B7280' }}
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={(value) => `₹${(value/1000).toFixed(0)}K`}
                                        />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: 'white', 
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '12px',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }}
                                            formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, '']}
                                        />
                                        <Bar dataKey="Business" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="Securities" stackId="a" fill="#8B5CF6" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="Gold" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="RealEstate" stackId="a" fill="#F97316" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="Cryptocurrency" stackId="a" fill="#FBBF24" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-4">
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-blue-500"></div>
                                    <span className="text-xs text-gray-600">Business</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-purple-500"></div>
                                    <span className="text-xs text-gray-600">Securities</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-amber-500"></div>
                                    <span className="text-xs text-gray-600">Gold</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-orange-500"></div>
                                    <span className="text-xs text-gray-600">Real Estate</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-yellow-400"></div>
                                    <span className="text-xs text-gray-600">Crypto</span>
                                </div>
                            </div>
                        </div>

                        {/* Income Share + Income Ranking */}
                        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex gap-4">
                                {/* Income Share Pie */}
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-gray-800 mb-2">Income Share</h3>
                                    <div className="relative h-40">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={incomeShareData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={35}
                                                    outerRadius={60}
                                                    dataKey="value"
                                                    startAngle={90}
                                                    endAngle={-270}
                                                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                                                    labelLine={false}
                                                >
                                                    {incomeShareData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-lg font-bold text-gray-800">₹{(totalIncome).toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {incomeShareData.map((item, index) => (
                                            <div key={index} className="flex items-center gap-1">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                <span className="text-[10px] text-gray-500">{item.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Income Ranking */}
                                <div className="w-36">
                                    <h3 className="text-sm font-bold text-gray-800 mb-3">Income Ranking</h3>
                                    <div className="space-y-2">
                                        {incomeRankingData.map((item, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                                <span className="text-xs text-gray-600 w-20 truncate">{item.name}</span>
                                                <div 
                                                    className="h-5 rounded-r-full flex items-center justify-end px-2"
                                                    style={{ 
                                                        backgroundColor: item.color,
                                                        width: `${(item.amount / 13488) * 60}px`,
                                                        minWidth: '40px'
                                                    }}
                                                >
                                                    <span className="text-[10px] text-white font-medium">{(item.amount/1000).toFixed(1)}K</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Ratio Income - Fixed vs Total */}
                            <div className="mt-4 pt-4 border-t border-gray-100">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-sm font-semibold text-gray-700">Fixed Income Ratio</h4>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-500">{100 - incomeRatioPercent}% variable</span>
                                        <div className="relative w-12 h-12">
                                            <svg className="w-12 h-12 transform -rotate-90">
                                                <circle cx="24" cy="24" r="20" stroke="#E5E7EB" strokeWidth="4" fill="none" />
                                                <circle 
                                                    cx="24" cy="24" r="20" 
                                                    stroke="#3B82F6" 
                                                    strokeWidth="4" 
                                                    fill="none"
                                                    strokeDasharray={`${incomeRatioPercent * 1.256} 125.6`}
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <span className="text-xs font-bold text-gray-800">{incomeRatioPercent}%</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Card & Calendar */}
                        <div className="lg:col-span-4 space-y-6">
                            {/* Premium Card Panel */}
                            <div className="bg-gradient-to-br from-violet-600 to-purple-700 p-5 rounded-2xl shadow-lg text-white">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                            <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                                            <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" strokeWidth="2"/>
                                        </svg>
                                    </div>
                                    <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full"></div>
                                </div>
                                <p className="text-base tracking-widest mb-4 font-mono">1234 .... .... 5678</p>
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-xs text-white/70">Balance</p>
                                        <p className="text-xl font-bold">₹{totalBalance.toLocaleString('en-IN')}</p>
                                    </div>
                                    <div className="flex gap-1">
                                        <div className="w-5 h-5 bg-red-500 rounded-full opacity-80"></div>
                                        <div className="w-5 h-5 bg-yellow-500 rounded-full opacity-80 -ml-2"></div>
                                    </div>
                                </div>
                            </div>

                            {/* Calendar Panel */}
                            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-base font-bold text-gray-800">Calendar</h3>
                                    <div className="flex items-center gap-1">
                                        <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                            <ChevronLeftIcon />
                                        </button>
                                        <span className="text-xs font-medium text-gray-700 min-w-[90px] text-center">
                                            {fullMonths[calendarDate.getMonth()].toUpperCase()} {calendarDate.getFullYear()}
                                        </span>
                                        <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                            <ChevronRightIcon />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-7 gap-1 mb-1">
                                    {['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].map((day, index) => (
                                        <div key={day} className={`w-8 h-6 flex items-center justify-center text-[10px] font-medium ${index === 0 || index === 6 ? 'text-blue-600' : 'text-gray-500'}`}>
                                            {day}
                                        </div>
                                    ))}
                                </div>
                                
                                <div className="grid grid-cols-7 gap-1">
                                    {renderCalendarDays()}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Row: Income by Days */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-800">Income by Days</h3>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                                    <span className="text-sm text-gray-600">Fixed Costs</span>
                                    <span className="text-sm font-bold text-gray-800">₹{fixedCostsTotal.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                                    <span className="text-sm text-gray-600">Non-Fixed Cost</span>
                                    <span className="text-sm font-bold text-gray-800">₹{nonFixedCostsTotal.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                        </div>
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={incomeByDaysData} barGap={0}>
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
                                    <Bar dataKey="fixedCost" fill="#F97316" radius={[2, 2, 0, 0]} barSize={8} />
                                    <Bar dataKey="nonFixedCost" fill="#06B6D4" radius={[2, 2, 0, 0]} barSize={8} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Income;
