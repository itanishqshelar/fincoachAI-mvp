import { useState } from 'react';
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

const Expenses = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState('NOV');
    const [calendarDate, setCalendarDate] = useState(new Date());

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    // Cost Ranking Data (horizontal bars)
    const costRankingData = [
        { name: 'Holidays', amount: 2340, color: '#F97316' },
        { name: 'Loans', amount: 2100, color: '#F97316' },
        { name: 'Food', amount: 1950, color: '#F97316' },
        { name: 'Utility Payments', amount: 1800, color: '#8B5CF6' },
        { name: 'Hairdresser', amount: 1650, color: '#8B5CF6' },
        { name: 'Restaurants', amount: 1500, color: '#8B5CF6' },
        { name: 'Unexpected expenses', amount: 1400, color: '#3B82F6' },
        { name: 'Travel transport', amount: 1300, color: '#3B82F6' },
        { name: 'Furniture & utensils', amount: 1200, color: '#3B82F6' },
        { name: 'Snacks on the way', amount: 1100, color: '#06B6D4' },
        { name: 'Cosmetics & perfum', amount: 1000, color: '#06B6D4' },
        { name: 'Clothing & footwear', amount: 950, color: '#06B6D4' },
        { name: 'Fuel', amount: 900, color: '#10B981' },
        { name: 'Gotheli', amount: 850, color: '#10B981' },
        { name: 'Insurance', amount: 800, color: '#10B981' },
        { name: 'Alcohol', amount: 750, color: '#EAB308' },
        { name: 'Washing', amount: 700, color: '#EAB308' },
        { name: 'Excursions', amount: 650, color: '#EAB308' },
        { name: 'Household chemicals', amount: 600, color: '#EC4899' },
        { name: 'Mobile connection', amount: 550, color: '#EC4899' },
        { name: 'BedLinen & tablecloth', amount: 500, color: '#EC4899' },
        { name: 'Hobby', amount: 450, color: '#A855F7' },
        { name: 'Internet & TV', amount: 400, color: '#A855F7' },
        { name: 'Medications', amount: 380, color: '#A855F7' },
        { name: 'Gym', amount: 350, color: '#6366F1' },
        { name: 'Hygiene products', amount: 320, color: '#6366F1' },
        { name: 'Training courses', amount: 300, color: '#6366F1' },
        { name: 'Spare parts', amount: 280, color: '#14B8A6' },
        { name: 'Cat food', amount: 250, color: '#14B8A6' },
        { name: 'Bags, packages', amount: 220, color: '#14B8A6' },
        { name: 'Parking', amount: 200, color: '#F43F5E' },
    ];

    // Fixed Costs Data (grouped by category)
    const fixedCostsData = {
        Business: [
            { name: 'Loans', amount: 296 },
            { name: 'Training courses', amount: 375 },
            { name: 'Travel public transport', amount: 1225 },
            { name: 'Mobile connection', amount: 458 },
        ],
        Home: [
            { name: 'Food', amount: 2240 },
            { name: 'Utility Payments', amount: 1796 },
            { name: 'Internet & TV', amount: 413 },
            { name: 'Household chemicals', amount: 468 },
            { name: 'Furniture & utensils', amount: 1049 },
            { name: 'BedLinen & tablecloth', amount: 431 },
            { name: 'Cat food', amount: 119 },
            { name: 'Clothing & footwear', amount: 839 },
            { name: 'Gym', amount: 384 },
            { name: 'Hygiene products', amount: 379 },
            { name: 'Medications', amount: 390 },
            { name: 'Hairdresser', amount: 1792 },
            { name: 'Cosmetics & perfum', amount: 985 },
        ],
        Car: [
            { name: 'Fuel', amount: 792 },
            { name: 'Spare parts', amount: 370 },
            { name: 'Parking', amount: 99 },
            { name: 'Washing', amount: 510 },
            { name: 'Insurance', amount: 640 },
        ],
    };

    // Non-Fixed Costs Data
    const nonFixedCostsData = {
        Rest: [
            { name: 'Holidays', amount: 2327, color: '#3B82F6' },
            { name: 'Excursions', amount: 501, color: '#3B82F6' },
            { name: 'Restaurants', amount: 1601, color: '#22C55E' },
            { name: 'Gotheli', amount: 751, color: '#22C55E' },
            { name: 'Bags, packages, boxes', amount: 110, color: '#EAB308' },
            { name: 'Snacks on the way', amount: 985, color: '#EAB308' },
            { name: 'Alcohol', amount: 517, color: '#F97316' },
            { name: 'Hobby', amount: 422, color: '#F97316' },
        ],
        Other: [
            { name: 'Unexpected expenses', amount: 1284, color: '#8B5CF6' },
        ],
    };

    // Used Budget by Days Data
    const usedBudgetData = Array.from({ length: 30 }, (_, i) => ({
        day: i + 1,
        fixedCost: Math.floor(Math.random() * 400) + 300,
        nonFixedCost: Math.floor(Math.random() * 300) + 100,
    }));

    const totalBalance = 803100;
    const fixedCostsTotal = 18050;
    const nonFixedCostsTotal = 8498;
    const ratioCostsPercent = 68;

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

    const maxCostAmount = Math.max(...costRankingData.map(item => item.amount));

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
                        <h2 className="text-xl font-bold text-gray-800">Expenses Overview</h2>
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
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium transition-all">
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
                        {/* Cost Ranking Panel */}
                        <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Cost Ranking</h3>
                            <div className="h-[420px] overflow-y-auto pr-2 scrollbar-thin">
                                <div className="space-y-2">
                                    {costRankingData.map((item, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <span className="text-[10px] text-gray-500 w-28 truncate text-right">{item.name}</span>
                                            <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full rounded-full transition-all"
                                                    style={{ 
                                                        width: `${(item.amount / maxCostAmount) * 100}%`,
                                                        backgroundColor: item.color
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Fixed Costs Panel */}
                        <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Fixed Costs</h3>
                            <div className="h-[420px] overflow-y-auto pr-2">
                                {Object.entries(fixedCostsData).map(([category, items]) => (
                                    <div key={category} className="mb-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{category}</span>
                                        </div>
                                        <div className="space-y-1.5">
                                            {items.map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between">
                                                    <span className="text-xs text-gray-600 truncate flex-1">{item.name}</span>
                                                    <div className="flex items-center gap-2">
                                                        <div 
                                                            className="h-2 bg-purple-500 rounded-full"
                                                            style={{ width: `${Math.min((item.amount / 2500) * 80, 80)}px` }}
                                                        ></div>
                                                        <span className="text-xs font-medium text-gray-700 w-14 text-right">₹{item.amount}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Non-Fixed Costs Panel */}
                        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Non-Fixed Cost</h3>
                            <div className="h-[420px] overflow-y-auto pr-2">
                                {Object.entries(nonFixedCostsData).map(([category, items]) => (
                                    <div key={category} className="mb-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{category}</span>
                                        </div>
                                        <div className="space-y-1.5">
                                            {items.map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between">
                                                    <span className="text-[11px] text-gray-600 truncate flex-1">{item.name}</span>
                                                    <div className="flex items-center gap-1">
                                                        <div 
                                                            className="h-2 rounded-full"
                                                            style={{ 
                                                                width: `${Math.min((item.amount / 2500) * 50, 50)}px`,
                                                                backgroundColor: item.color
                                                            }}
                                                        ></div>
                                                        <span className="text-[10px] font-medium text-gray-700 w-12 text-right">₹{item.amount}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}

                                {/* Ratio Costs */}
                                <div className="mt-6 pt-4 border-t border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-semibold text-gray-700">Ratio Costs</h4>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-gray-500">32%</span>
                                            <div className="relative w-14 h-14">
                                                <svg className="w-14 h-14 transform -rotate-90">
                                                    <circle cx="28" cy="28" r="22" stroke="#E5E7EB" strokeWidth="5" fill="none" />
                                                    <circle 
                                                        cx="28" cy="28" r="22" 
                                                        stroke="#8B5CF6" 
                                                        strokeWidth="5" 
                                                        fill="none"
                                                        strokeDasharray={`${ratioCostsPercent * 1.38} 138`}
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <span className="text-sm font-bold text-gray-800">{ratioCostsPercent}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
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

                    {/* Bottom Row: Used Budget */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-800">Used Budget</h3>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-purple-500"></div>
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
                                <BarChart data={usedBudgetData} barGap={0}>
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
                                        formatter={(value, name) => [
                                            `₹${value.toLocaleString('en-IN')}`,
                                            name === 'fixedCost' ? 'Fixed' : 'Non-Fixed'
                                        ]}
                                    />
                                    <Bar dataKey="fixedCost" fill="#8B5CF6" radius={[2, 2, 0, 0]} barSize={10} />
                                    <Bar dataKey="nonFixedCost" fill="#06B6D4" radius={[2, 2, 0, 0]} barSize={10} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Expenses;
