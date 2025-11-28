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
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
} from 'recharts';
import { goalAPI, dashboardAPI } from '../services/api';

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

const FinancialGoals = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return monthNames[new Date().getMonth()];
    });
    const [loading, setLoading] = useState(true);
    const [goals, setGoals] = useState([]);
    const [goalsSummary, setGoalsSummary] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    const goalColors = ['#EF4444', '#F97316', '#F59E0B', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899'];

    // Fetch goals data
    const fetchGoalsData = useCallback(async () => {
        try {
            setLoading(true);
            const [goalsRes, summaryRes, dashRes] = await Promise.all([
                goalAPI.getAll(),
                goalAPI.getSummary(),
                dashboardAPI.getOverview()
            ]);
            
            setGoals(goalsRes.data);
            setGoalsSummary(summaryRes.data);
            setDashboardData(dashRes.data);
        } catch (error) {
            console.error('Error fetching goals data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchGoalsData();
    }, [fetchGoalsData]);

    // Goals Data from API
    const goalsData = useMemo(() => {
        if (!goals.length) return [];
        return goals.slice(0, 4).map((goal, index) => {
            const target = goal.targetAmount || 0;
            const current = goal.currentAmount || 0;
            return {
                name: goal.name || 'Unnamed Goal',
                amount: target,
                color: goalColors[index % goalColors.length],
                progress: target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0
            };
        });
    }, [goals]);

    const totalGoalAmount = goalsSummary?.totalTargetAmount || 
        goals.reduce((sum, g) => sum + (g.targetAmount || 0), 0);
    const totalCurrentAmount = goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
    const overallProgress = goalsSummary?.averageProgress || 
        (totalGoalAmount > 0 ? Math.min(Math.round((totalCurrentAmount / totalGoalAmount) * 100), 100) : 0);

    // Distribution Data from API - shows how total goal target is distributed across goals
    const distributionData = useMemo(() => {
        if (!goals.length) return [];
        const total = goals.reduce((sum, g) => sum + (g.targetAmount || 0), 0);
        if (total === 0) return [];
        const colors = ['#3B82F6', '#06B6D4', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];
        return goals.slice(0, 4).map((goal, index) => {
            const targetAmount = goal.targetAmount || 0;
            return {
                name: goal.name || 'Unnamed Goal',
                value: Math.round((targetAmount / total) * 100),
                color: colors[index % colors.length]
            };
        });
    }, [goals]);

    // Goal Management Data (Radar Chart) from API - shows current progress vs target
    const goalManagementData = useMemo(() => {
        if (!goals.length) return [];
        return goals.slice(0, 4).map(goal => {
            const target = goal.targetAmount || 0;
            const current = goal.currentAmount || 0;
            return {
                goal: (goal.name || 'Goal').substring(0, 10),
                finish: target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0,
                start: 100  // Target is always 100%
            };
        });
    }, [goals]);

    // Monthly Plan Data (simulated based on goals)
    const monthlyPlanData = useMemo(() => {
        return months.map((month, idx) => {
            const base = { month };
            goals.slice(0, 4).forEach((goal, gIdx) => {
                base[`goal${gIdx + 1}`] = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100) + (idx * 5) - 30);
            });
            base.factPlan = Math.round(overallProgress + (idx - 5) * 3);
            return base;
        });
    }, [goals, overallProgress]);

    // Implementation Data from API - shows contribution history per goal
    const implementationData = useMemo(() => {
        if (!goals.length) return [];
        return goals.slice(0, 4).map((goal, index) => {
            const contributions = goal.contributions || [];
            const currentAmount = goal.currentAmount || 0;
            // Get last 3 contributions or distribute current amount into 3 parts if no contributions
            let segments = contributions.slice(-3).map(c => c.amount || 0);
            if (segments.length === 0 && currentAmount > 0) {
                // If no contributions but has current amount, show as single segment
                segments = [currentAmount, 0, 0];
            }
            while (segments.length < 3) segments.unshift(0);
            return {
                name: goal.name || 'Unnamed Goal',
                amount: currentAmount,
                segments
            };
        });
    }, [goals]);

    const totalBalance = dashboardData?.balance || user?.balance || 0;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Render concentric goal rings
    const renderGoalRings = () => {
        const centerX = 100;
        const centerY = 100;
        const baseRadius = 30;
        const ringWidth = 12;
        const ringGap = 4;

        return goalsData.map((goal, index) => {
            const radius = baseRadius + (index * (ringWidth + ringGap));
            const circumference = 2 * Math.PI * radius;
            const progress = (goal.progress / 100) * circumference;

            return (
                <g key={index}>
                    {/* Background ring */}
                    <circle
                        cx={centerX}
                        cy={centerY}
                        r={radius}
                        fill="none"
                        stroke="#E5E7EB"
                        strokeWidth={ringWidth}
                    />
                    {/* Progress ring */}
                    <circle
                        cx={centerX}
                        cy={centerY}
                        r={radius}
                        fill="none"
                        stroke={goal.color}
                        strokeWidth={ringWidth}
                        strokeDasharray={`${progress} ${circumference}`}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${centerX} ${centerY})`}
                    />
                </g>
            );
        });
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
                        <h2 className="text-xl font-bold text-gray-800">Financial Goals Overview</h2>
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
                                <button 
                                    onClick={() => navigate('/debts')}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all"
                                >
                                    <DebtIcon />
                                    Debts
                                </button>
                            </li>
                            <li>
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium transition-all">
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
                        {/* Goal Decomposition */}
                        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Goal Decomposition</h3>
                            <div className="flex gap-4">
                                {/* Concentric Rings */}
                                <div className="relative">
                                    <svg width="200" height="200" viewBox="0 0 200 200">
                                        {renderGoalRings()}
                                        {/* Center text */}
                                        <text x="100" y="95" textAnchor="middle" className="text-2xl font-bold fill-gray-800">
                                            {overallProgress}%
                                        </text>
                                        <text x="100" y="115" textAnchor="middle" className="text-xs fill-gray-500">
                                            ₹{totalGoalAmount.toLocaleString('en-IN')}
                                        </text>
                                    </svg>
                                </div>

                                {/* Goal Legend */}
                                <div className="flex flex-col justify-center space-y-2">
                                    {goalsData.map((goal, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-gray-700">₹{(goal.amount/1000).toFixed(0)}K</span>
                                            <div 
                                                className="w-3 h-3 rounded-sm"
                                                style={{ backgroundColor: goal.color }}
                                            ></div>
                                            <span className="text-sm text-gray-600">{goal.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Goal Management (Radar Chart) */}
                        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Goal Management</h3>
                            <div className="h-52">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart data={goalManagementData} cx="50%" cy="50%" outerRadius="70%">
                                        <PolarGrid stroke="#E5E7EB" />
                                        <PolarAngleAxis 
                                            dataKey="goal" 
                                            tick={{ fontSize: 11, fill: '#6B7280' }}
                                        />
                                        <PolarRadiusAxis 
                                            angle={90} 
                                            domain={[0, 100]} 
                                            tick={{ fontSize: 10, fill: '#9CA3AF' }}
                                        />
                                        <Radar
                                            name="Start"
                                            dataKey="start"
                                            stroke="#6B7280"
                                            fill="#6B7280"
                                            fillOpacity={0.1}
                                            strokeWidth={2}
                                        />
                                        <Radar
                                            name="Finish"
                                            dataKey="finish"
                                            stroke="#06B6D4"
                                            fill="#06B6D4"
                                            fillOpacity={0.4}
                                            strokeWidth={2}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex justify-center gap-6 mt-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                                    <span className="text-xs text-gray-600">Finish</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                                    <span className="text-xs text-gray-600">Start</span>
                                </div>
                            </div>
                        </div>

                        {/* Card & Implementation */}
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

                            {/* Implementation Panel */}
                            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                                <h3 className="text-base font-bold text-gray-800 mb-3">Implementation</h3>
                                <div className="space-y-3">
                                    {implementationData.map((goal, index) => (
                                        <div key={index}>
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs text-gray-600">{goal.name}</span>
                                                <span className="text-xs font-semibold text-gray-700">₹{(goal.amount/1000).toFixed(0)}K</span>
                                            </div>
                                            <div className="h-6 bg-gray-100 rounded-lg overflow-hidden flex">
                                                <div 
                                                    className="h-full bg-cyan-500"
                                                    style={{ width: `${(goal.segments[0] / goal.amount) * 100}%` }}
                                                ></div>
                                                <div 
                                                    className="h-full bg-orange-500"
                                                    style={{ width: `${(goal.segments[1] / goal.amount) * 100}%` }}
                                                ></div>
                                                <div 
                                                    className="h-full bg-red-500"
                                                    style={{ width: `${(goal.segments[2] / goal.amount) * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Distribution */}
                        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Distribution</h3>
                            <div className="flex items-center gap-4">
                                <div className="relative h-44 w-44">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={distributionData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={45}
                                                outerRadius={70}
                                                dataKey="value"
                                                startAngle={90}
                                                endAngle={-270}
                                                label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                                                labelLine={false}
                                            >
                                                {distributionData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-lg font-bold text-gray-800">₹{(totalGoalAmount/1000).toFixed(0)}K</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {distributionData.map((item, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <div 
                                                className="w-3 h-3 rounded-sm"
                                                style={{ backgroundColor: item.color }}
                                            ></div>
                                            <span className="text-sm text-gray-600">{item.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Monthly Plan */}
                        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Monthly Plan</h3>
                            <div className="h-52">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyPlanData} barCategoryGap="15%">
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
                                            tickFormatter={(value) => `${value}%`}
                                        />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: 'white', 
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '12px',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }}
                                            formatter={(value) => [`${value}%`, '']}
                                        />
                                        <Bar dataKey="goal1" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="goal2" stackId="a" fill="#06B6D4" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="goal3" stackId="a" fill="#8B5CF6" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="goal4" stackId="a" fill="#1F2937" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex justify-center gap-4 mt-3">
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-blue-500"></div>
                                    <span className="text-xs text-gray-600">Goal 1</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-cyan-500"></div>
                                    <span className="text-xs text-gray-600">Goal 2</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-purple-500"></div>
                                    <span className="text-xs text-gray-600">Goal 3</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-gray-800"></div>
                                    <span className="text-xs text-gray-600">Goal 4</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 rounded-sm bg-orange-500"></div>
                                    <span className="text-xs text-gray-600">% Fact Plan</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default FinancialGoals;
