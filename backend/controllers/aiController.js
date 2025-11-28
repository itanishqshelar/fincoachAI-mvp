const asyncHandler = require('express-async-handler');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Expense = require('../models/expenseModel');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// @desc    Get AI Financial Advice
// @route   POST /api/ai/advice
// @access  Private
const getFinancialAdvice = asyncHandler(async (req, res) => {
    console.log('Requesting AI advice...');

    // 1. Fetch user's recent expenses
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 }).limit(20);

    if (!expenses || expenses.length === 0) {
        res.json({ advice: "Start adding your expenses to get personalized financial advice!" });
        return;
    }

    // 2. Prepare context for AI
    const expenseSummary = expenses.map(e => `- ${e.title}: $${e.amount} (${e.category}) on ${e.date.toISOString().split('T')[0]}`).join('\n');

    const prompt = `
    You are an expert financial coach. Here are the user's recent expenses:
    ${expenseSummary}

    Analyze these spending habits. 
    1. Identify the top spending category.
    2. Give one specific, actionable tip to save money based on this data.
    3. Keep the tone encouraging but professional.
    4. Keep the response concise (under 100 words).
    `;

    try {
        // Defaulting to gemini-1.5-flash, will update if needed
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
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

    // Fetch context (expenses)
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 }).limit(20);
    const expenseSummary = expenses.map(e => `- ${e.title}: $${e.amount} (${e.category}) on ${e.date.toISOString().split('T')[0]}`).join('\n');

    const systemPrompt = `
    You are FinCoach, an expert financial advisor. 
    The user has the following recent expenses:
    ${expenseSummary}

    Answer the user's questions based on this data and general financial wisdom.
    Keep answers concise, helpful, and encouraging.
    `;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: systemPrompt }],
                },
                {
                    role: "model",
                    parts: [{ text: "Hello! I am FinCoach, your personal financial advisor. I have analyzed your recent expenses. How can I help you today?" }],
                },
            ],
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        res.json({ message: text });

    } catch (error) {
        console.error('AI Chat Error:', error);
        res.status(500).json({ message: 'Failed to chat', error: error.message });
    }
});

module.exports = { getFinancialAdvice, chatWithCoach };
