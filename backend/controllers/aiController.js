const asyncHandler = require('express-async-handler');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Expense = require('../models/expenseModel');
const Income = require('../models/incomeModel');
const Debt = require('../models/debtModel');
const Investment = require('../models/investmentModel');
const Goal = require('../models/goalModel');
const Budget = require('../models/budgetModel');
const User = require('../models/userModel');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper function to fetch all user financial data
const getUserFinancialData = async (userId) => {
    const [user, expenses, income, debts, investments, goals, budgets] = await Promise.all([
        User.findById(userId).select('-password'),
        Expense.find({ user: userId }).sort({ date: -1 }).limit(50),
        Income.find({ user: userId }).sort({ date: -1 }).limit(50),
        Debt.find({ user: userId, isActive: true }),
        Investment.find({ user: userId, isActive: true }),
        Goal.find({ user: userId, isActive: true }),
        Budget.find({ user: userId, isActive: true })
    ]);

    // Calculate summaries
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
    const totalDebt = debts.reduce((sum, d) => sum + d.currentBalance, 0);
    const totalInvestmentValue = investments.reduce((sum, i) => sum + (i.currentPrice * i.quantity), 0);
    const totalInvested = investments.reduce((sum, i) => sum + (i.purchasePrice * i.quantity), 0);
    const totalGoalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalGoalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);

    return {
        user: {
            name: user?.name,
            balance: user?.balance || 0,
            monthlyIncome: user?.monthlyIncome || 0,
            savingsGoal: user?.savingsGoal || 0,
            currency: user?.currency || 'INR'
        },
        expenses: {
            recent: expenses.slice(0, 20).map(e => ({
                title: e.title,
                amount: e.amount,
                category: e.category,
                date: e.date?.toISOString().split('T')[0],
                isRecurring: e.isRecurring
            })),
            total: totalExpenses,
            count: expenses.length
        },
        income: {
            sources: income.slice(0, 20).map(i => ({
                title: i.title,
                amount: i.amount,
                category: i.category,
                type: i.type,
                frequency: i.frequency,
                date: i.date?.toISOString().split('T')[0]
            })),
            total: totalIncome,
            count: income.length
        },
        debts: {
            list: debts.map(d => ({
                name: d.name,
                type: d.type,
                principalAmount: d.principalAmount,
                currentBalance: d.currentBalance,
                interestRate: d.interestRate,
                minimumPayment: d.minimumPayment,
                lender: d.lender
            })),
            totalDebt,
            count: debts.length
        },
        investments: {
            portfolio: investments.map(i => ({
                name: i.name,
                symbol: i.symbol,
                type: i.type,
                category: i.category,
                purchasePrice: i.purchasePrice,
                currentPrice: i.currentPrice,
                quantity: i.quantity,
                profitLoss: (i.currentPrice - i.purchasePrice) * i.quantity,
                profitLossPercent: ((i.currentPrice - i.purchasePrice) / i.purchasePrice * 100).toFixed(2)
            })),
            totalValue: totalInvestmentValue,
            totalInvested,
            totalProfitLoss: totalInvestmentValue - totalInvested,
            count: investments.length
        },
        goals: {
            list: goals.map(g => ({
                name: g.name,
                targetAmount: g.targetAmount,
                currentAmount: g.currentAmount,
                category: g.category,
                priority: g.priority,
                targetDate: g.targetDate?.toISOString().split('T')[0],
                progressPercent: ((g.currentAmount / g.targetAmount) * 100).toFixed(1)
            })),
            totalTarget: totalGoalTarget,
            totalCurrent: totalGoalCurrent,
            overallProgress: totalGoalTarget > 0 ? ((totalGoalCurrent / totalGoalTarget) * 100).toFixed(1) : 0,
            count: goals.length
        },
        budgets: {
            list: budgets.map(b => ({
                category: b.category,
                limit: b.limit,
                period: b.period
            })),
            count: budgets.length
        },
        summary: {
            netWorth: (user?.balance || 0) + totalInvestmentValue - totalDebt,
            savingsRate: totalIncome > 0 ? (((totalIncome - totalExpenses) / totalIncome) * 100).toFixed(1) : 0,
            debtToIncomeRatio: totalIncome > 0 ? ((totalDebt / (totalIncome * 12)) * 100).toFixed(1) : 0
        }
    };
};

// @desc    Get AI Financial Advice
// @route   POST /api/ai/advice
// @access  Private
const getFinancialAdvice = asyncHandler(async (req, res) => {
    console.log('Requesting AI advice...');

    // 1. Fetch user's complete financial data
    const financialData = await getUserFinancialData(req.user._id);

    if (financialData.expenses.count === 0 && financialData.income.count === 0) {
        res.json({ advice: "Start adding your expenses and income to get personalized financial advice!" });
        return;
    }

    // 2. Prepare comprehensive context for AI
    const prompt = `
    You are an expert financial coach. Here is the user's complete financial profile:

    **User Profile:**
    - Name: ${financialData.user.name}
    - Current Balance: ₹${financialData.user.balance.toLocaleString('en-IN')}
    - Monthly Income Setting: ₹${financialData.user.monthlyIncome.toLocaleString('en-IN')}
    - Savings Goal: ₹${financialData.user.savingsGoal.toLocaleString('en-IN')}

    **Financial Summary:**
    - Net Worth: ₹${financialData.summary.netWorth.toLocaleString('en-IN')}
    - Savings Rate: ${financialData.summary.savingsRate}%
    - Debt-to-Income Ratio: ${financialData.summary.debtToIncomeRatio}%

    **Recent Expenses (${financialData.expenses.count} total, showing recent):**
    ${financialData.expenses.recent.map(e => `- ${e.title}: ₹${e.amount} (${e.category})`).join('\n')}

    **Income Sources (${financialData.income.count} total):**
    ${financialData.income.sources.map(i => `- ${i.title}: ₹${i.amount} (${i.category}, ${i.type})`).join('\n')}

    **Active Debts (${financialData.debts.count} total, ₹${financialData.debts.totalDebt.toLocaleString('en-IN')}):**
    ${financialData.debts.list.map(d => `- ${d.name}: ₹${d.currentBalance.toLocaleString('en-IN')} at ${d.interestRate}% (${d.type})`).join('\n')}

    **Investments (${financialData.investments.count} total, Value: ₹${financialData.investments.totalValue.toLocaleString('en-IN')}):**
    ${financialData.investments.portfolio.map(i => `- ${i.name}: ₹${(i.currentPrice * i.quantity).toLocaleString('en-IN')} (${i.profitLossPercent}% ${i.profitLoss >= 0 ? 'profit' : 'loss'})`).join('\n')}

    **Financial Goals (${financialData.goals.count} goals, ${financialData.goals.overallProgress}% overall progress):**
    ${financialData.goals.list.map(g => `- ${g.name}: ₹${g.currentAmount.toLocaleString('en-IN')}/₹${g.targetAmount.toLocaleString('en-IN')} (${g.progressPercent}%)`).join('\n')}

    Analyze this complete financial profile and provide:
    1. Key insight about their overall financial health
    2. Top priority action item based on their data
    3. One specific, actionable tip
    Keep the tone encouraging but professional. Keep the response concise (under 150 words).
    `;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ advice: text });
    } catch (error) {
        console.error('AI Error:', error);
        res.status(500).json({
            message: 'Failed to generate advice',
            error: error.message,
            details: error.response ? error.response.data : 'No response data'
        });
    }
});

// @desc    Chat with AI Financial Coach
// @route   POST /api/ai/chat
// @access  Private
const chatWithCoach = asyncHandler(async (req, res) => {
    console.log('Chat request received');
    const { message } = req.body;

    // Fetch complete financial context
    const financialData = await getUserFinancialData(req.user._id);
    
    // Prepare comprehensive financial context
    const financialContext = `
**USER'S COMPLETE FINANCIAL PROFILE:**

**Account Overview:**
- Name: ${financialData.user.name}
- Current Balance: ₹${financialData.user.balance.toLocaleString('en-IN')}
- Monthly Income Setting: ₹${financialData.user.monthlyIncome.toLocaleString('en-IN')}
- Currency: ${financialData.user.currency}

**Financial Health Summary:**
- Net Worth: ₹${financialData.summary.netWorth.toLocaleString('en-IN')}
- Savings Rate: ${financialData.summary.savingsRate}%
- Debt-to-Income Ratio: ${financialData.summary.debtToIncomeRatio}%

**Expenses (Total: ₹${financialData.expenses.total.toLocaleString('en-IN')} from ${financialData.expenses.count} transactions):**
${financialData.expenses.recent.slice(0, 10).map(e => `- ${e.title}: ₹${e.amount} (${e.category}) on ${e.date}`).join('\n')}

**Income Sources (Total: ₹${financialData.income.total.toLocaleString('en-IN')} from ${financialData.income.count} entries):**
${financialData.income.sources.slice(0, 10).map(i => `- ${i.title}: ₹${i.amount} (${i.category}, ${i.type})`).join('\n')}

**Active Debts (Total: ₹${financialData.debts.totalDebt.toLocaleString('en-IN')}):**
${financialData.debts.list.length > 0 ? financialData.debts.list.map(d => `- ${d.name} (${d.type}): ₹${d.currentBalance.toLocaleString('en-IN')} remaining at ${d.interestRate}% interest, Min Payment: ₹${d.minimumPayment}, Lender: ${d.lender || 'N/A'}`).join('\n') : 'No active debts'}

**Investment Portfolio (Total Value: ₹${financialData.investments.totalValue.toLocaleString('en-IN')}, P&L: ₹${financialData.investments.totalProfitLoss.toLocaleString('en-IN')}):**
${financialData.investments.portfolio.length > 0 ? financialData.investments.portfolio.map(i => `- ${i.name} (${i.type}/${i.category}): ${i.quantity} units @ ₹${i.currentPrice} = ₹${(i.currentPrice * i.quantity).toLocaleString('en-IN')} (${i.profitLossPercent}% return)`).join('\n') : 'No investments'}

**Financial Goals (${financialData.goals.overallProgress}% overall progress):**
${financialData.goals.list.length > 0 ? financialData.goals.list.map(g => `- ${g.name} (${g.category}, ${g.priority} priority): ₹${g.currentAmount.toLocaleString('en-IN')}/₹${g.targetAmount.toLocaleString('en-IN')} (${g.progressPercent}% complete) - Target: ${g.targetDate}`).join('\n') : 'No goals set'}

**Budget Limits:**
${financialData.budgets.list.length > 0 ? financialData.budgets.list.map(b => `- ${b.category}: ₹${b.limit.toLocaleString('en-IN')} (${b.period})`).join('\n') : 'No budgets set'}
`;

    const systemPrompt = `
You are FinCoach, an expert AI financial advisor with access to the user's complete financial data. You can provide personalized advice based on their actual financial situation.

${financialContext}

**YOUR CAPABILITIES:**
1. Analyze spending patterns and suggest improvements
2. Provide debt management strategies
3. Suggest investment opportunities based on their portfolio
4. Track goal progress and recommend adjustments
5. Recommend loan schemes when appropriate - ALWAYS include real website links

**IMPORTANT - LOAN RECOMMENDATIONS:**
When the user asks about loans or you think a loan would help their situation, suggest REAL Indian loan schemes with actual links. Include:
- Government schemes (PM Mudra Yojana, Stand-Up India, etc.)
- Bank personal loans (SBI, HDFC, ICICI, etc.)
- Home loans, education loans, vehicle loans as relevant

Always format loan suggestions like this:
🏦 **[Loan Name]**
- Interest Rate: X-Y%
- Eligibility: Brief criteria
- Apply: [Bank/Portal Name](https://actual-link.com)

**RESPONSE GUIDELINES:**
- Base all advice on the user's actual data shown above
- Be specific with numbers from their profile
- Keep responses helpful, encouraging, and actionable
- Use ₹ for currency (Indian Rupees)
- Format responses with markdown for better readability
- When suggesting loans, provide 2-3 real options with links
`;

    try {
        // Use Gemini with Google Search grounding for real-time loan info
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.0-flash",
            // Enable grounding with Google Search for loan queries
            tools: [{
                googleSearch: {}
            }]
        });

        // Check if the message is about loans to decide on grounding
        const isLoanQuery = /loan|borrow|credit|finance|scheme|mudra|subsidy|mortgage|emi|interest rate/i.test(message);

        let result;
        if (isLoanQuery) {
            // Use search grounding for loan-related queries
            const searchPrompt = `${systemPrompt}

The user is asking about loans/financial schemes. Search for current Indian loan schemes and provide real, verified information with actual website links.

User's question: ${message}

Provide 2-3 relevant loan options with:
1. Current interest rates
2. Eligibility criteria  
3. Direct application links (real URLs)
4. Why this might suit their financial profile`;

            result = await model.generateContent({
                contents: [{ role: "user", parts: [{ text: searchPrompt }] }],
            });
        } else {
            // Regular chat without search grounding
            const chat = model.startChat({
                history: [
                    {
                        role: "user",
                        parts: [{ text: systemPrompt }],
                    },
                    {
                        role: "model",
                        parts: [{ text: "Hello! I'm FinCoach, your personal AI financial advisor. I have complete access to your financial profile including your income, expenses, debts, investments, and goals. I can see your current net worth, savings rate, and all your transactions. How can I help you today?" }],
                    },
                ],
            });

            result = await chat.sendMessage(message);
        }

        const response = await result.response;
        const text = response.text();

        res.json({ message: text });

    } catch (error) {
        console.error('AI Chat Error:', error);
        res.status(500).json({ message: 'Failed to chat', error: error.message });
    }
});

// @desc    Search for loan schemes
// @route   POST /api/ai/loan-schemes
// @access  Private
const searchLoanSchemes = asyncHandler(async (req, res) => {
    const { loanType, amount, purpose } = req.body;
    
    // Fetch user's financial data for personalized recommendations
    const financialData = await getUserFinancialData(req.user._id);
    
    const prompt = `
You are a loan advisor in India. Based on the user's financial profile and loan requirements, search for and recommend the best loan schemes.

**User's Financial Profile:**
- Monthly Income: ₹${financialData.user.monthlyIncome.toLocaleString('en-IN')}
- Current Balance: ₹${financialData.user.balance.toLocaleString('en-IN')}
- Existing Debts: ₹${financialData.debts.totalDebt.toLocaleString('en-IN')}
- Net Worth: ₹${financialData.summary.netWorth.toLocaleString('en-IN')}
- Debt-to-Income Ratio: ${financialData.summary.debtToIncomeRatio}%

**Loan Requirements:**
- Type: ${loanType || 'Any'}
- Amount Needed: ₹${amount ? amount.toLocaleString('en-IN') : 'Not specified'}
- Purpose: ${purpose || 'Not specified'}

Search for current loan schemes available in India and provide 5 recommendations in this format:

For each scheme, provide:
🏦 **[Scheme/Bank Name]**
- **Type:** Personal/Home/Business/Education etc.
- **Interest Rate:** X% - Y% p.a.
- **Loan Amount:** ₹X to ₹Y
- **Tenure:** X to Y years
- **Processing Fee:** X%
- **Key Features:** Brief bullet points
- **Eligibility:** Age, income, credit score requirements
- **Why suitable:** Based on user's profile
- **Apply Here:** [Official Website](https://actual-url.com)

Include a mix of:
1. Government schemes (PMMY, Stand-Up India, PMEGP, etc.)
2. Public sector banks (SBI, PNB, BOB, etc.)
3. Private banks (HDFC, ICICI, Axis, etc.)
4. NBFCs if relevant

Prioritize schemes where the user is likely to be eligible based on their financial profile.
`;

    try {
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.0-flash",
            tools: [{
                googleSearch: {}
            }]
        });

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
        });
        
        const response = await result.response;
        const text = response.text();

        res.json({ 
            schemes: text,
            userProfile: {
                monthlyIncome: financialData.user.monthlyIncome,
                existingDebt: financialData.debts.totalDebt,
                debtToIncomeRatio: financialData.summary.debtToIncomeRatio
            }
        });
    } catch (error) {
        console.error('Loan Search Error:', error);
        res.status(500).json({ message: 'Failed to search loan schemes', error: error.message });
    }
});

module.exports = { getFinancialAdvice, chatWithCoach, searchLoanSchemes };
