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
    AreaChart,
    Area,
    ComposedChart,
} from 'recharts';
import { investmentAPI, dashboardAPI } from '../services/api';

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

const Investments = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return monthNames[new Date().getMonth()];
    });
    const [calendarDate, setCalendarDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [investments, setInvestments] = useState([]);
    const [portfolioSummary, setPortfolioSummary] = useState(null);
    const [performanceData, setPerformanceData] = useState([]);
    const [dashboardData, setDashboardData] = useState(null);

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const typeColors = {
        'Stocks': '#3B82F6',
        'Mutual Funds': '#8B5CF6',
        'ETF': '#EC4899',
        'Crypto': '#F97316',
        'Bonds': '#10B981',
        'Real Estate': '#06B6D4',
        'Gold': '#F59E0B',
        'Fixed Deposit': '#14B8A6',
        'Other': '#6366F1'
    };

    // Fetch investment data
    const fetchInvestmentData = useCallback(async () => {
        try {
            setLoading(true);
            const [investRes, portfolioRes, perfRes, dashRes] = await Promise.all([
                investmentAPI.getAll(),
                investmentAPI.getPortfolioSummary(),
                investmentAPI.getPerformance(12),
                dashboardAPI.getOverview()
            ]);
            
            setInvestments(investRes.data);
            setPortfolioSummary(portfolioRes.data);
            setPerformanceData(perfRes.data);
            setDashboardData(dashRes.data);
        } catch (error) {
            console.error('Error fetching investment data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInvestmentData();
    }, [fetchInvestmentData]);

    // Investment Portfolio Data from API
    const portfolioData = useMemo(() => {
        if (!portfolioSummary?.byType) return [];
        const total = portfolioSummary.byType.reduce((sum, t) => sum + (t.value || 0), 0);
        if (total === 0) return [];
        return portfolioSummary.byType.map((type, index) => ({
            name: type.type,
            value: Math.round(((type.value || 0) / total) * 100),
            color: typeColors[type.type] || Object.values(typeColors)[index % Object.keys(typeColors).length]
        }));
    }, [portfolioSummary]);

    // Monthly Performance Data
    const monthlyPerformanceData = useMemo(() => {
        if (!performanceData?.monthlyReturns) {
            // Fallback data
            return months.map((month, i) => ({
                month,
                value: Math.random() * 50000 - 20000,
                isPositive: Math.random() > 0.4
            }));
        }
        return performanceData.monthlyReturns.map(m => ({
            month: m.month.split('-')[1] ? months[parseInt(m.month.split('-')[1]) - 1] : m.month,
            value: m.return || 0,
            isPositive: (m.return || 0) >= 0
        }));
    }, [performanceData]);

    // Portfolio Capitalization Data (Daily simulation)
    const capitalizationData = useMemo(() => {
        const baseValue = portfolioSummary?.totalCurrentValue || 100000;
        return Array.from({ length: 31 }, (_, i) => ({
            day: i + 1,
            value: baseValue + (Math.random() - 0.5) * baseValue * 0.1,
            top: baseValue * 1.1
        }));
    }, [portfolioSummary]);

    // Profit Portfolio Data
    const profitData = useMemo(() => {
        const profitPct = parseFloat(portfolioSummary?.profitLossPercent) || 0;
        const pricePercent = profitPct >= 0 ? Math.abs(profitPct) : 100 - Math.abs(profitPct);
        const drawdownPercent = 100 - pricePercent;
        return [
            { name: 'Price', value: Math.max(0, pricePercent), color: '#10B981' },
            { name: 'Drawdown', value: Math.max(0, drawdownPercent), color: '#EF4444' }
        ];
    }, [portfolioSummary]);

    // Summary values from API
    const totalPortfolioValue = portfolioSummary?.totalCurrentValue || 0;
    const totalPurchasePrice = portfolioSummary?.totalInvested || 0;
    const priceChange = portfolioSummary?.totalProfitLoss || 0;
    const priceChangePercent = parseFloat(portfolioSummary?.profitLossPercent) || 0;
    const totalBalance = dashboardData?.balance || user?.balance || 0;
    const profitPercent = Math.round(priceChangePercent);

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

    // Custom bar for waterfall chart
    const CustomBar = (props) => {
        const { x, y, width, height, payload } = props;
        const fill = payload.isTotal ? '#10B981' : (payload.isPositive ? '#10B981' : '#EF4444');
        return <rect x={x} y={y} width={width} height={Math.abs(height)} fill={fill} rx={2} />;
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
                        <h2 className="text-xl font-bold text-gray-800">Investments Overview</h2>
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
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium transition-all">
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

                    {/* Top Row - Investment Portfolio */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                        {/* Investment Portfolio Panel */}
                        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            {/* Summary Stats */}
                            <div className="flex items-center gap-8 mb-6">
                                <h3 className="text-lg font-bold text-gray-800">Investment Portfolio</h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-500">Invested</span>
                                    <span className="text-lg font-bold text-blue-600">₹{totalPurchasePrice.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-500">Profit/Loss</span>
                                    <span className={`text-lg font-bold ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>₹{Math.abs(priceChange).toLocaleString('en-IN')}</span>
                                    <span className={`text-sm font-semibold ${priceChangePercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>{priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(1)}%</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-500">Current Value</span>
                                    <span className="text-lg font-bold text-gray-800">₹{totalPortfolioValue.toLocaleString('en-IN')}</span>
                                </div>
                            </div>

                            <div className="flex gap-6">
                                {/* Pie Chart */}
                                <div className="w-64">
                                    <div className="relative h-48">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={portfolioData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={50}
                                                    outerRadius={80}
                                                    dataKey="value"
                                                    startAngle={90}
                                                    endAngle={-270}
                                                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                                                    labelLine={false}
                                                >
                                                    {portfolioData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="text-center">
                                                <p className="text-lg font-bold text-gray-800">₹{totalPortfolioValue.toLocaleString('en-IN')}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-3 mt-3 justify-center">
                                        {portfolioData.map((item, index) => (
                                            <div key={index} className="flex items-center gap-1">
                                                <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: item.color }}></div>
                                                <span className="text-[10px] text-gray-500">{item.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Monthly Performance Bar Chart */}
                                <div className="flex-1 h-56">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={monthlyPerformanceData} barCategoryGap="15%">
                                            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                                            <XAxis 
                                                dataKey="month" 
                                                tick={{ fontSize: 10, fill: '#9CA3AF' }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis 
                                                tick={{ fontSize: 10, fill: '#9CA3AF' }}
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
                                                formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Value']}
                                            />
                                            <Bar 
                                                dataKey="value" 
                                                radius={[4, 4, 0, 0]}
                                                shape={(props) => {
                                                    const { x, y, width, height, payload } = props;
                                                    const fill = payload.isTotal ? '#10B981' : (payload.value >= 0 ? '#10B981' : '#EF4444');
                                                    const barHeight = Math.abs(height);
                                                    const barY = payload.value >= 0 ? y : y - barHeight;
                                                    return <rect x={x} y={barY} width={width} height={barHeight} fill={fill} rx={4} />;
                                                }}
                                            >
                                                {monthlyPerformanceData.map((entry, index) => (
                                                    <Cell 
                                                        key={`cell-${index}`} 
                                                        fill={entry.isTotal ? '#10B981' : (entry.value >= 0 ? '#10B981' : '#EF4444')} 
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Card & Calendar Panel */}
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

                    {/* Bottom Row - Portfolio Capitalization & Profit */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Portfolio Capitalization */}
                        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Portfolio Capitalization</h3>
                            <div className="h-56">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={capitalizationData}>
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
                                        <Bar dataKey="value" fill="#10B981" radius={[2, 2, 0, 0]} barSize={12} />
                                        <Bar dataKey="top" fill="#EF4444" radius={[2, 2, 0, 0]} barSize={12} />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Profit Portfolio */}
                        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Profit Portfolio</h3>
                            <div className="flex items-center gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                            <span className="text-sm text-gray-600">Price</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                            <span className="text-sm text-gray-600">Drawdown</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="relative w-32 h-32">
                                    <svg className="w-32 h-32 transform -rotate-90">
                                        <circle 
                                            cx="64" cy="64" r="50" 
                                            stroke="#E5E7EB" 
                                            strokeWidth="12" 
                                            fill="none" 
                                        />
                                        <circle 
                                            cx="64" cy="64" r="50" 
                                            stroke="#EF4444" 
                                            strokeWidth="12" 
                                            fill="none"
                                            strokeDasharray={`${Math.abs(profitPercent) * 3.14} 314`}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-2xl font-bold text-gray-800">{profitPercent}%</span>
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

export default Investments;
