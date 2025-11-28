import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Simple markdown parser for chat messages
const parseMarkdown = (text) => {
    if (!text) return '';
    
    // Split by code blocks first to protect them
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
        if (part.startsWith('```')) {
            // Code block
            const code = part.replace(/```\w*\n?/g, '').replace(/```$/g, '');
            return <pre key={index} className="bg-gray-800 text-green-400 p-3 rounded-lg my-2 overflow-x-auto text-sm font-mono">{code}</pre>;
        }
        
        // Process regular text
        const lines = part.split('\n');
        return lines.map((line, lineIndex) => {
            // Headers
            if (line.startsWith('### ')) {
                return <h3 key={`${index}-${lineIndex}`} className="font-bold text-lg mt-3 mb-1">{processInlineMarkdown(line.slice(4))}</h3>;
            }
            if (line.startsWith('## ')) {
                return <h2 key={`${index}-${lineIndex}`} className="font-bold text-xl mt-3 mb-1">{processInlineMarkdown(line.slice(3))}</h2>;
            }
            if (line.startsWith('# ')) {
                return <h1 key={`${index}-${lineIndex}`} className="font-bold text-2xl mt-3 mb-1">{processInlineMarkdown(line.slice(2))}</h1>;
            }
            
            // Bullet points
            if (line.startsWith('- ') || line.startsWith('* ')) {
                return <li key={`${index}-${lineIndex}`} className="ml-4 list-disc">{processInlineMarkdown(line.slice(2))}</li>;
            }
            
            // Numbered lists
            if (/^\d+\.\s/.test(line)) {
                return <li key={`${index}-${lineIndex}`} className="ml-4 list-decimal">{processInlineMarkdown(line.replace(/^\d+\.\s/, ''))}</li>;
            }
            
            // Empty lines
            if (line.trim() === '') {
                return <br key={`${index}-${lineIndex}`} />;
            }
            
            // Regular paragraphs
            return <p key={`${index}-${lineIndex}`} className="my-1">{processInlineMarkdown(line)}</p>;
        });
    });
};

// Process inline markdown (bold, italic, links, etc.)
const processInlineMarkdown = (text) => {
    if (!text) return text;
    
    const elements = [];
    let lastIndex = 0;
    
    // Combined regex for all inline patterns
    const patterns = [
        { regex: /\*\*(.+?)\*\*/g, render: (match, p1, key) => <strong key={key} className="font-semibold">{p1}</strong> },
        { regex: /\*(.+?)\*/g, render: (match, p1, key) => <em key={key}>{p1}</em> },
        { regex: /`(.+?)`/g, render: (match, p1, key) => <code key={key} className="bg-gray-200 px-1 rounded text-sm font-mono">{p1}</code> },
        { regex: /\[([^\]]+)\]\(([^)]+)\)/g, render: (match, p1, p2, key) => (
            <a key={key} href={p2} target="_blank" rel="noopener noreferrer" 
               className="text-blue-600 hover:text-blue-800 underline font-medium">
                {p1} 🔗
            </a>
        )},
    ];
    
    // Find all matches
    let allMatches = [];
    patterns.forEach(({ regex, render }) => {
        let match;
        const r = new RegExp(regex.source, regex.flags);
        while ((match = r.exec(text)) !== null) {
            allMatches.push({ 
                index: match.index, 
                length: match[0].length, 
                match: match,
                render 
            });
        }
    });
    
    // Sort by position
    allMatches.sort((a, b) => a.index - b.index);
    
    // Filter overlapping matches
    const filteredMatches = [];
    let lastEnd = 0;
    allMatches.forEach(m => {
        if (m.index >= lastEnd) {
            filteredMatches.push(m);
            lastEnd = m.index + m.length;
        }
    });
    
    // Build elements
    filteredMatches.forEach((m, i) => {
        if (m.index > lastIndex) {
            elements.push(text.slice(lastIndex, m.index));
        }
        elements.push(m.render(m.match[0], m.match[1], m.match[2], `inline-${i}`));
        lastIndex = m.index + m.length;
    });
    
    if (lastIndex < text.length) {
        elements.push(text.slice(lastIndex));
    }
    
    return elements.length > 0 ? elements : text;
};

// Icon Components
const LogoIcon = () => (
    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const SendIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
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

const LogoutIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const SettingsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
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

const Chat = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([
        { role: 'model', text: "Hello! I'm **FinCoach**, your personal AI financial advisor. 🎯\n\nI have complete access to your financial profile including:\n- 💰 Income & Expenses\n- 💳 Debts & Loans\n- 📈 Investments\n- 🎯 Financial Goals\n- 📊 Budget limits\n\nI can also **search the internet** to find the best loan schemes and financial products for you with direct application links!\n\nHow can I help you today?" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };

            const { data } = await axios.post('http://localhost:5000/api/ai/chat', { message: userMessage.text }, config);

            const aiMessage = { role: 'model', text: data.message };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error('Chat Error:', error);
            const errorMessage = { role: 'model', text: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 text-gray-800 flex flex-col">
            {/* Header - Full Width */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50 shadow-sm">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <LogoIcon />
                        <h1 className="text-xl font-bold text-blue-600">FinCoachAI</h1>
                    </div>

                    <h2 className="text-xl font-semibold text-gray-700">Chat with AI Coach</h2>

                    {/* Profile Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-all"
                        >
                            <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-gray-700 hidden md:block">{user?.name}</span>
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
            </header>

            {/* Content Area with Sidebar */}
            <div className="flex flex-1">
                {/* Sidebar */}
                <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                    {/* Navigation */}
                    <nav className="flex-1 p-4">
                        <ul className="space-y-2">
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
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 text-blue-600 font-medium transition-all"
                                >
                                    <ChatIcon />
                                    Chat Coach
                                </button>
                            </li>
                        </ul>
                    </nav>
                </aside>

                {/* Main Content */}
                <div className="flex-1 flex flex-col">
                    {/* Chat Area */}
                    <main className="flex-1 p-4 md:p-8 flex flex-col">
                        <div className="flex-1 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {messages.map((msg, index) => (
                                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user'
                                                ? 'bg-blue-600 text-white rounded-br-none'
                                                : 'bg-gray-100 text-gray-700 rounded-bl-none border border-gray-200'
                                            }`}>
                                            {msg.role === 'user' ? msg.text : (
                                                <div className="prose prose-sm max-w-none">
                                                    {parseMarkdown(msg.text)}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {loading && (
                                    <div className="flex justify-start">
                                        <div className="bg-gray-100 text-gray-600 p-4 rounded-2xl rounded-bl-none border border-gray-200">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                                <span className="ml-2">Thinking...</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div className="p-4 bg-gray-50 border-t border-gray-200">
                                {/* Quick action buttons */}
                                <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
                                    <button
                                        onClick={() => setInput("What loan schemes are available for me based on my profile?")}
                                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-sm text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all whitespace-nowrap"
                                    >
                                        🏦 Loan Schemes
                                    </button>
                                    <button
                                        onClick={() => setInput("Analyze my spending patterns and suggest improvements")}
                                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-sm text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all whitespace-nowrap"
                                    >
                                        📊 Spending Analysis
                                    </button>
                                    <button
                                        onClick={() => setInput("How can I pay off my debts faster?")}
                                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-sm text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all whitespace-nowrap"
                                    >
                                        💳 Debt Strategy
                                    </button>
                                    <button
                                        onClick={() => setInput("What investment options suit my risk profile?")}
                                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-sm text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all whitespace-nowrap"
                                    >
                                        📈 Investment Tips
                                    </button>
                                    <button
                                        onClick={() => setInput("Give me a summary of my overall financial health")}
                                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-sm text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all whitespace-nowrap"
                                    >
                                        🎯 Financial Health
                                    </button>
                                </div>
                                <form onSubmit={handleSend} className="flex gap-4">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder="Ask about your finances..."
                                        className="flex-1 bg-white border border-gray-300 text-gray-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                                        disabled={loading}
                                    />
                                    <button
                                        type="submit"
                                        disabled={loading || !input.trim()}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center gap-2"
                                    >
                                        <SendIcon />
                                        Send
                                    </button>
                                </form>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Chat;
