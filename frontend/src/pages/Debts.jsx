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
    ScatterChart,
    Scatter,
    ZAxis,
} from 'recharts';
import { debtAPI, dashboardAPI } from '../services/api';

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

const Debts = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return monthNames[new Date().getMonth()];
    });
    const [calendarDate, setCalendarDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [debts, setDebts] = useState([]);
    const [debtSummary, setDebtSummary] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const typeColors = {
        'Mortgage': '#06B6D4',
        'Credit Card': '#10B981',
        'Personal Loan': '#F59E0B',
        'Car Loan': '#EC4899',
        'Student Loan': '#8B5CF6',
        'Business Loan': '#3B82F6',
        'Other': '#6366F1'
    };

    // Fetch debt data
    const fetchDebtData = useCallback(async () => {
        try {
            setLoading(true);
            const [debtRes, summaryRes, dashRes] = await Promise.all([
                debtAPI.getAll(),
                debtAPI.getSummary(),
                dashboardAPI.getOverview()
            ]);
            
            setDebts(debtRes.data);
            setDebtSummary(summaryRes.data);
            setDashboardData(dashRes.data);
        } catch (error) {
            console.error('Error fetching debt data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDebtData();
    }, [fetchDebtData]);

    // Debt summary values from API
    const totalDebtAmount = debtSummary?.totalDebt || 0;
    const totalPrincipal = debtSummary?.totalPrincipal || 0;
    const repaymentAmount = debtSummary?.totalPaid || 0;
    const repaymentPercent = totalPrincipal > 0 ? Math.round((repaymentAmount / totalPrincipal) * 100) : 0;
    const creditUtilization = parseFloat(debtSummary?.creditUtilization) || 0;
    const averageInterestRate = parseFloat(debtSummary?.averageInterestRate) || 0;

    // Calculate CIBIL Credit Score based on Indian parameters
    // CIBIL score ranges: 300-900
    // Factors: Payment history (35%), Credit utilization (30%), Credit age (15%), Credit mix (10%), New credit (10%)
    const calculateCreditScore = useMemo(() => {
        // Base score
        let score = 750;
        
        // Payment history factor (35%) - based on repayment percentage
        // Good repayment history increases score
        const paymentHistoryImpact = repaymentPercent >= 90 ? 50 : 
                                     repaymentPercent >= 70 ? 30 :
                                     repaymentPercent >= 50 ? 10 :
                                     repaymentPercent >= 30 ? -20 : -50;
        
        // Credit utilization factor (30%) - lower is better
        // Under 30% is ideal for credit cards
        const utilizationImpact = creditUtilization <= 10 ? 40 :
                                  creditUtilization <= 30 ? 20 :
                                  creditUtilization <= 50 ? 0 :
                                  creditUtilization <= 75 ? -30 : -60;
        
        // Debt-to-income indicator (using total debt vs typical income)
        // Lower debt relative to typical middle-class income is better
        const debtLevel = totalDebtAmount;
        const debtImpact = debtLevel < 100000 ? 30 :
                          debtLevel < 500000 ? 15 :
                          debtLevel < 2000000 ? 0 :
                          debtLevel < 5000000 ? -20 : -40;
        
        // Credit mix factor - having different types of credit is good
        const creditTypes = debtSummary?.byType?.length || 0;
        const mixImpact = creditTypes >= 3 ? 20 : creditTypes >= 2 ? 10 : 0;
        
        // Interest rate factor - higher rates may indicate risk
        const rateImpact = averageInterestRate < 10 ? 15 :
                          averageInterestRate < 15 ? 5 :
                          averageInterestRate < 20 ? -10 : -25;
        
        score += paymentHistoryImpact + utilizationImpact + debtImpact + mixImpact + rateImpact;
        
        // Clamp score to CIBIL range (300-900)
        return Math.max(300, Math.min(900, score));
    }, [repaymentPercent, creditUtilization, totalDebtAmount, debtSummary, averageInterestRate]);

    // Credit score category based on CIBIL standards
    const getCreditCategory = (score) => {
        if (score >= 750) return { label: 'Excellent', color: '#10B981', description: 'You have an excellent credit score!' };
        if (score >= 700) return { label: 'Good', color: '#22C55E', description: 'Your credit score is good.' };
        if (score >= 650) return { label: 'Fair', color: '#F59E0B', description: 'Your credit score is fair.' };
        if (score >= 550) return { label: 'Poor', color: '#F97316', description: 'Your credit score needs improvement.' };
        return { label: 'Very Poor', color: '#EF4444', description: 'Your credit score is very poor.' };
    };

    const creditScore = calculateCreditScore;
    const creditCategory = getCreditCategory(creditScore);

    // Loan Portfolio Distribution Data from API
    const loanDistributionData = useMemo(() => {
        if (!debtSummary?.byType) return [];
        const total = debtSummary.byType.reduce((sum, t) => sum + (t.balance || 0), 0);
        if (total === 0) return [];
        return debtSummary.byType.map((type, index) => ({
            name: type.type,
            value: Math.round(((type.balance || 0) / total) * 100),
            percent: Math.round(((type.balance || 0) / total) * 100),
            color: typeColors[type.type] || Object.values(typeColors)[index % Object.keys(typeColors).length]
        }));
    }, [debtSummary]);

    // Bubble chart data for debt vs interest rate
    const debtBubbleData = useMemo(() => {
        if (!debts.length) return [];
        const colors = ['#8B5CF6', '#06B6D4', '#EC4899', '#F59E0B', '#10B981'];
        return debts.map((debt, index) => ({
            x: debt.interestRate || 5,
            y: debt.currentBalance || 0,
            z: debt.minimumPayment || 500,
            name: debt.name,
            color: colors[index % colors.length]
        }));
    }, [debts]);

    // Closing Debts Data (simulated daily)
    const closingDebtsData = useMemo(() => {
        const baseAmount = debtSummary?.totalDebt || 50000;
        return Array.from({ length: 30 }, (_, i) => ({
            day: i + 1,
            amount: baseAmount - (i * baseAmount * 0.01)
        }));
    }, [debtSummary]);

    // Credit funds data
    const creditFunds = totalPrincipal;
    const redeemed = repaymentAmount;
    const usedCreditPercent = repaymentPercent;
    const totalBalance = dashboardData?.balance || user?.balance || 0;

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
                        <h2 className="text-xl font-bold text-gray-800">Debts Overview</h2>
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
                                <button 
                                    onClick={() => navigate('/investments')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <InvestmentIcon />
                                    Investments
                                </button>
                            </li>
                            <li>
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium transition-all">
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
                        {/* Debt Summary + Bubble Chart + Loan Distribution */}
                        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            {/* Summary Stats */}
                            <div className="flex items-center gap-8 mb-6">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-500">Total Debt Amount</span>
                                    <span className="text-xl font-bold text-red-500">- ₹{totalDebtAmount.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-500">Repayment</span>
                                    <span className="text-xl font-bold text-green-500">+ ₹{repaymentAmount.toLocaleString('en-IN')}</span>
                                    <span className="text-sm font-medium text-gray-600">{repaymentPercent}%</span>
                                </div>
                            </div>

                            <div className="flex gap-6">
                                {/* Bubble Chart - Debt vs Interest Rate */}
                                <div className="flex-1">
                                    <div className="h-52">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                                <XAxis 
                                                    type="number" 
                                                    dataKey="x" 
                                                    name="Interest Rate" 
                                                    unit="%" 
                                                    domain={[0, 20]}
                                                    tick={{ fontSize: 10, fill: '#9CA3AF' }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    label={{ value: 'Interest Rate', position: 'bottom', fontSize: 10, fill: '#9CA3AF' }}
                                                />
                                                <YAxis 
                                                    type="number" 
                                                    dataKey="y" 
                                                    name="Amount"
                                                    tick={{ fontSize: 10, fill: '#9CA3AF' }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tickFormatter={(value) => `₹${(value/1000).toFixed(0)}K`}
                                                />
                                                <ZAxis type="number" dataKey="z" range={[200, 800]} />
                                                <Tooltip 
                                                    contentStyle={{ 
                                                        backgroundColor: 'white', 
                                                        border: '1px solid #E5E7EB',
                                                        borderRadius: '12px',
                                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                                    }}
                                                    formatter={(value, name) => {
                                                        if (name === 'Amount') return [`₹${value.toLocaleString('en-IN')}`, name];
                                                        if (name === 'Interest Rate') return [`${value}%`, name];
                                                        return [value, name];
                                                    }}
                                                />
                                                <Scatter data={debtBubbleData}>
                                                    {debtBubbleData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Scatter>
                                            </ScatterChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Loan Portfolio Distribution */}
                                <div className="w-72">
                                    <h3 className="text-base font-bold text-gray-800 mb-3 text-center">Loan Portfolio Distribution</h3>
                                    <div className="relative h-40">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={loanDistributionData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={40}
                                                    outerRadius={65}
                                                    dataKey="value"
                                                    startAngle={90}
                                                    endAngle={-270}
                                                >
                                                    {loanDistributionData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="text-center">
                                                <p className="text-xs text-gray-500">{loanDistributionData[0]?.name || 'No Data'}</p>
                                                <p className="text-xl font-bold text-gray-800">{loanDistributionData[0]?.percent || 0}%</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2">
                                        {loanDistributionData.map((item, index) => (
                                            <div key={index} className="flex items-center gap-1">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                <span className="text-[10px] text-gray-500">{item.name}</span>
                                                <span className="text-[10px] font-medium text-gray-700">{item.percent}%</span>
                                            </div>
                                        ))}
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

                            {/* CIBIL Credit Score Speedometer */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                                <h3 className="text-base font-bold text-gray-800 mb-2 text-center">CIBIL Credit Score</h3>
                                <div className="relative flex justify-center">
                                    {/* Speedometer SVG */}
                                    <svg width="200" height="120" viewBox="0 0 200 120">
                                        {/* Background arc segments */}
                                        <defs>
                                            <linearGradient id="veryPoorGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#EF4444" />
                                                <stop offset="100%" stopColor="#F97316" />
                                            </linearGradient>
                                            <linearGradient id="poorGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#F97316" />
                                                <stop offset="100%" stopColor="#F59E0B" />
                                            </linearGradient>
                                            <linearGradient id="fairGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#F59E0B" />
                                                <stop offset="100%" stopColor="#84CC16" />
                                            </linearGradient>
                                            <linearGradient id="goodGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#84CC16" />
                                                <stop offset="100%" stopColor="#22C55E" />
                                            </linearGradient>
                                            <linearGradient id="excellentGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#22C55E" />
                                                <stop offset="100%" stopColor="#10B981" />
                                            </linearGradient>
                                        </defs>
                                        
                                        {/* Arc segments - Very Poor (300-549) */}
                                        <path
                                            d="M 20 100 A 80 80 0 0 1 52 36"
                                            fill="none"
                                            stroke="#EF4444"
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                        />
                                        {/* Poor (550-649) */}
                                        <path
                                            d="M 56 32 A 80 80 0 0 1 100 20"
                                            fill="none"
                                            stroke="#F97316"
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                        />
                                        {/* Fair (650-699) */}
                                        <path
                                            d="M 104 20 A 80 80 0 0 1 144 32"
                                            fill="none"
                                            stroke="#F59E0B"
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                        />
                                        {/* Good (700-749) */}
                                        <path
                                            d="M 148 36 A 80 80 0 0 1 172 68"
                                            fill="none"
                                            stroke="#22C55E"
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                        />
                                        {/* Excellent (750-900) */}
                                        <path
                                            d="M 174 72 A 80 80 0 0 1 180 100"
                                            fill="none"
                                            stroke="#10B981"
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                        />
                                        
                                        {/* Needle */}
                                        <g transform={`rotate(${((creditScore - 300) / 600) * 180 - 90}, 100, 100)`}>
                                            <line x1="100" y1="100" x2="100" y2="35" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
                                            <circle cx="100" cy="100" r="8" fill="#1F2937" />
                                            <circle cx="100" cy="100" r="4" fill="white" />
                                        </g>
                                        
                                        {/* Score labels */}
                                        <text x="15" y="115" fontSize="10" fill="#9CA3AF">300</text>
                                        <text x="175" y="115" fontSize="10" fill="#9CA3AF">900</text>
                                    </svg>
                                </div>
                                
                                {/* Score Display */}
                                <div className="text-center mt-2">
                                    <span className="text-3xl font-bold" style={{ color: creditCategory.color }}>{creditScore}</span>
                                    <div className="flex items-center justify-center gap-2 mt-1">
                                        <span 
                                            className="px-3 py-1 rounded-full text-sm font-semibold text-white"
                                            style={{ backgroundColor: creditCategory.color }}
                                        >
                                            {creditCategory.label}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">{creditCategory.description}</p>
                                </div>
                                
                                {/* Score Range Legend */}
                                <div className="flex justify-between mt-4 px-2">
                                    <div className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                        <span className="text-[9px] text-gray-500">Poor</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                                        <span className="text-[9px] text-gray-500">Fair</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                        <span className="text-[9px] text-gray-500">Average</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                        <span className="text-[9px] text-gray-500">Good</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                        <span className="text-[9px] text-gray-500">Excellent</span>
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

                    {/* Bottom Row - Closing Debts & Credit Funds */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Closing Debts */}
                        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Closing Debts</h3>
                            <div className="h-52">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={closingDebtsData}>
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
                                            formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Amount']}
                                        />
                                        <Bar dataKey="amount" fill="#3B82F6" radius={[2, 2, 0, 0]} barSize={12} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Total & Used Credit Funds */}
                        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex gap-6">
                                {/* Total */}
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-gray-800 mb-4">Total</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                            <span className="text-sm text-gray-600">Credit Funds</span>
                                        </div>
                                        <p className="text-xl font-bold text-blue-500">₹{creditFunds.toLocaleString('en-IN')}</p>
                                        
                                        <div className="flex items-center gap-2 mt-4">
                                            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                                            <span className="text-sm text-gray-600">Redeemed</span>
                                        </div>
                                        <p className="text-xl font-bold text-gray-700">₹{redeemed.toLocaleString('en-IN')}</p>
                                    </div>
                                </div>

                                {/* Used Credit Funds */}
                                <div className="w-36">
                                    <h3 className="text-sm font-bold text-gray-800 mb-3">Used Credit Funds</h3>
                                    <div className="relative w-28 h-28 mx-auto">
                                        <svg className="w-28 h-28 transform -rotate-90">
                                            <circle 
                                                cx="56" cy="56" r="46" 
                                                stroke="#E5E7EB" 
                                                strokeWidth="10" 
                                                fill="none" 
                                            />
                                            <circle 
                                                cx="56" cy="56" r="46" 
                                                stroke="#3B82F6" 
                                                strokeWidth="10" 
                                                fill="none"
                                                strokeDasharray={`${usedCreditPercent * 2.89} 289`}
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-2xl font-bold text-gray-800">{usedCreditPercent}%</span>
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

export default Debts;
