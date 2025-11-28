/**
 * MongoDB Atlas Seed Script for FinCoachAI
 * Creates 3 years of comprehensive financial data for user tanishqshelar91@gmail.com
 * 
 * Run: node seed_database.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

// Models
const User = require('./models/userModel');
const Expense = require('./models/expenseModel');
const Income = require('./models/incomeModel');
const Budget = require('./models/budgetModel');
const Investment = require('./models/investmentModel');
const Debt = require('./models/debtModel');
const Goal = require('./models/goalModel');
const Autopay = require('./models/autopayModel');

// MongoDB Atlas Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://fincoach:fincoach123@cluster0.mongodb.net/fincoachAI?retryWrites=true&w=majority';

// Helper functions
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min, max) => Math.random() * (max - min) + min;
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Generate date within range
const randomDate = (start, end) => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Category expense patterns (monthly averages with variance)
const expensePatterns = {
    Food: { avg: 8000, variance: 2000, frequency: 25 },
    Transport: { avg: 4000, variance: 1500, frequency: 15 },
    Housing: { avg: 25000, variance: 0, frequency: 1 },
    Utilities: { avg: 5000, variance: 1500, frequency: 5 },
    Entertainment: { avg: 3000, variance: 2000, frequency: 8 },
    Healthcare: { avg: 2000, variance: 3000, frequency: 2 },
    Savings: { avg: 0, variance: 0, frequency: 0 },
    Other: { avg: 2000, variance: 1500, frequency: 4 }
};

// Expense titles by category
const expenseTitles = {
    Food: ['Grocery Shopping', 'Swiggy Order', 'Zomato Delivery', 'Restaurant Dinner', 'Coffee Shop', 'Lunch at Office', 'Breakfast', 'Snacks', 'Vegetables', 'Fruits'],
    Transport: ['Uber Ride', 'Ola Cab', 'Metro Recharge', 'Petrol Fill', 'Car Service', 'Parking', 'Auto Rickshaw', 'Bus Ticket', 'Toll Charges'],
    Housing: ['Rent Payment', 'Society Maintenance', 'Property Tax'],
    Utilities: ['Electricity Bill', 'Water Bill', 'Internet Bill', 'Mobile Recharge', 'Gas Bill', 'DTH Recharge'],
    Entertainment: ['Netflix Subscription', 'Amazon Prime', 'Movie Tickets', 'Concert Tickets', 'Gaming', 'Books', 'Spotify Premium', 'YouTube Premium'],
    Healthcare: ['Doctor Visit', 'Medicine Purchase', 'Lab Tests', 'Health Insurance', 'Gym Membership', 'Pharmacy'],
    Other: ['Clothing', 'Electronics', 'Home Decor', 'Gifts', 'Personal Care', 'Haircut', 'Laundry', 'Miscellaneous']
};

// Income sources
const incomeSources = {
    Salary: { amount: 85000, frequency: 'monthly', variance: 0 },
    Freelance: { amount: 15000, frequency: 'monthly', variance: 8000 },
    Investments: { amount: 5000, frequency: 'quarterly', variance: 3000 },
    Bonus: { amount: 50000, frequency: 'yearly', variance: 20000 },
    Dividends: { amount: 3000, frequency: 'quarterly', variance: 1500 }
};

// Investment portfolio
const investmentPortfolio = [
    { name: 'Reliance Industries', symbol: 'RELIANCE', type: 'Stocks', category: 'Large Cap', purchasePrice: 2100, quantity: 20 },
    { name: 'HDFC Bank', symbol: 'HDFCBANK', type: 'Stocks', category: 'Large Cap', purchasePrice: 1450, quantity: 15 },
    { name: 'Infosys', symbol: 'INFY', type: 'Stocks', category: 'Large Cap', purchasePrice: 1350, quantity: 25 },
    { name: 'Tata Motors', symbol: 'TATAMOTORS', type: 'Stocks', category: 'Mid Cap', purchasePrice: 450, quantity: 50 },
    { name: 'ICICI Prudential Bluechip', symbol: 'ICICIPRUBLU', type: 'Mutual Funds', category: 'Large Cap', purchasePrice: 65, quantity: 500 },
    { name: 'SBI Small Cap Fund', symbol: 'SBISMALL', type: 'Mutual Funds', category: 'Small Cap', purchasePrice: 120, quantity: 300 },
    { name: 'Axis Long Term Equity', symbol: 'AXISLTEF', type: 'Mutual Funds', category: 'Mid Cap', purchasePrice: 55, quantity: 400 },
    { name: 'Nifty 50 ETF', symbol: 'NIFTY50ETF', type: 'ETF', category: 'Index', purchasePrice: 180, quantity: 100 },
    { name: 'PPF Account', symbol: 'PPF', type: 'PPF', category: 'Debt', purchasePrice: 1, quantity: 150000 },
    { name: 'Fixed Deposit - SBI', symbol: 'FD-SBI', type: 'Fixed Deposit', category: 'Debt', purchasePrice: 1, quantity: 200000 },
    { name: 'Sovereign Gold Bond', symbol: 'SGB', type: 'Gold', category: 'Commodity', purchasePrice: 5200, quantity: 5 },
    { name: 'Bitcoin', symbol: 'BTC', type: 'Crypto', category: 'Other', purchasePrice: 3500000, quantity: 0.01 }
];

// Debt portfolio
const debtPortfolio = [
    { name: 'Home Loan - HDFC', type: 'Mortgage', principalAmount: 3500000, interestRate: 8.5, minimumPayment: 32000, dueDate: 5 },
    { name: 'Car Loan - ICICI', type: 'Car Loan', principalAmount: 600000, interestRate: 9.2, minimumPayment: 15000, dueDate: 10 },
    { name: 'HDFC Credit Card', type: 'Credit Card', principalAmount: 100000, interestRate: 36, minimumPayment: 5000, dueDate: 15, creditLimit: 200000 },
    { name: 'Personal Loan - Bajaj', type: 'Personal Loan', principalAmount: 200000, interestRate: 14, minimumPayment: 8000, dueDate: 20 }
];

// Financial goals
const financialGoals = [
    { name: 'Emergency Fund', targetAmount: 500000, category: 'Emergency Fund', priority: 'High', color: '#EF4444', monthlyContribution: 10000 },
    { name: 'Dream House', targetAmount: 5000000, category: 'House', priority: 'High', color: '#F97316', monthlyContribution: 25000 },
    { name: 'Retirement Corpus', targetAmount: 20000000, category: 'Retirement', priority: 'Medium', color: '#F59E0B', monthlyContribution: 15000 },
    { name: 'World Trip', targetAmount: 300000, category: 'Travel', priority: 'Low', color: '#3B82F6', monthlyContribution: 5000 }
];

// Budget allocations
const budgetAllocations = [
    { category: 'Food', limit: 12000, period: 'monthly' },
    { category: 'Transport', limit: 6000, period: 'monthly' },
    { category: 'Utilities', limit: 8000, period: 'monthly' },
    { category: 'Entertainment', limit: 5000, period: 'monthly' },
    { category: 'Healthcare', limit: 5000, period: 'monthly' },
    { category: 'Shopping', limit: 8000, period: 'monthly' },
    { category: 'Personal', limit: 3000, period: 'monthly' },
    { category: 'Education', limit: 5000, period: 'monthly' },
    { category: 'Other', limit: 5000, period: 'monthly' }
];

// Autopay bills
const autopayBills = [
    { title: 'Netflix Premium', amount: 649, category: 'Entertainment', frequency: 'monthly' },
    { title: 'Amazon Prime', amount: 1499, category: 'Entertainment', frequency: 'yearly' },
    { title: 'Spotify Family', amount: 179, category: 'Entertainment', frequency: 'monthly' },
    { title: 'Mobile Postpaid', amount: 599, category: 'Utilities', frequency: 'monthly' },
    { title: 'Internet Bill', amount: 999, category: 'Utilities', frequency: 'monthly' },
    { title: 'Gym Membership', amount: 2500, category: 'Healthcare', frequency: 'monthly' }
];

async function seedDatabase() {
    try {
        console.log('🔗 Connecting to MongoDB Atlas...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB Atlas');

        // Clear existing data for this user
        console.log('🧹 Clearing existing data...');
        const existingUser = await User.findOne({ email: 'tanishqshelar91@gmail.com' });
        if (existingUser) {
            await Promise.all([
                Expense.deleteMany({ user: existingUser._id }),
                Income.deleteMany({ user: existingUser._id }),
                Budget.deleteMany({ user: existingUser._id }),
                Investment.deleteMany({ user: existingUser._id }),
                Debt.deleteMany({ user: existingUser._id }),
                Goal.deleteMany({ user: existingUser._id }),
                Autopay.deleteMany({ user: existingUser._id })
            ]);
            await User.deleteOne({ _id: existingUser._id });
        }

        // Create user
        console.log('👤 Creating user...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('Tanishq@123', salt);
        
        const user = await User.create({
            name: 'Tanishq Shelar',
            email: 'tanishqshelar91@gmail.com',
            password: hashedPassword,
            authProvider: 'local',
            balance: 245000,
            monthlyIncome: 100000,
            savingsGoal: 30000,
            currency: 'INR'
        });
        console.log('✅ User created:', user.email);

        const userId = user._id;
        const now = new Date();
        const threeYearsAgo = new Date(now.getFullYear() - 3, now.getMonth(), 1);

        // Generate expenses for 3 years
        console.log('💸 Generating 3 years of expenses...');
        const expenses = [];
        let currentDate = new Date(threeYearsAgo);

        while (currentDate <= now) {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            
            // Generate expenses for each category
            for (const [category, pattern] of Object.entries(expensePatterns)) {
                if (pattern.frequency === 0) continue;

                const monthlyTotal = pattern.avg + randomBetween(-pattern.variance, pattern.variance);
                const numTransactions = pattern.frequency + randomBetween(-2, 2);
                
                for (let i = 0; i < numTransactions; i++) {
                    const amount = Math.round(monthlyTotal / numTransactions * randomFloat(0.5, 1.5));
                    if (amount <= 0) continue;

                    const expenseDate = new Date(year, month, randomBetween(1, 28));
                    if (expenseDate > now) continue;

                    expenses.push({
                        user: userId,
                        title: randomChoice(expenseTitles[category]),
                        amount,
                        category,
                        date: expenseDate,
                        description: `${category} expense`
                    });
                }
            }
            
            currentDate.setMonth(currentDate.getMonth() + 1);
        }
        
        await Expense.insertMany(expenses);
        console.log(`✅ Created ${expenses.length} expense records`);

        // Generate income for 3 years
        console.log('💰 Generating 3 years of income...');
        const incomes = [];
        currentDate = new Date(threeYearsAgo);

        while (currentDate <= now) {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();

            // Monthly salary (with yearly increments)
            const yearsFromStart = year - threeYearsAgo.getFullYear();
            const salaryMultiplier = 1 + (yearsFromStart * 0.1); // 10% yearly increment
            const baseSalary = incomeSources.Salary.amount * salaryMultiplier;
            
            incomes.push({
                user: userId,
                title: 'Monthly Salary',
                amount: Math.round(baseSalary),
                category: 'Salary',
                type: 'recurring',
                frequency: 'monthly',
                date: new Date(year, month, 1),
                description: 'Regular monthly salary'
            });

            // Freelance income (random months)
            if (Math.random() > 0.3) {
                incomes.push({
                    user: userId,
                    title: 'Freelance Project',
                    amount: incomeSources.Freelance.amount + randomBetween(-incomeSources.Freelance.variance, incomeSources.Freelance.variance),
                    category: 'Freelance',
                    type: 'one-time',
                    frequency: 'one-time',
                    date: new Date(year, month, randomBetween(5, 25)),
                    description: 'Freelance development work'
                });
            }

            // Quarterly dividends
            if (month % 3 === 0) {
                incomes.push({
                    user: userId,
                    title: 'Dividend Income',
                    amount: incomeSources.Dividends.amount + randomBetween(-incomeSources.Dividends.variance, incomeSources.Dividends.variance),
                    category: 'Dividends',
                    type: 'recurring',
                    frequency: 'quarterly',
                    date: new Date(year, month, 15),
                    description: 'Quarterly dividend from investments'
                });
            }

            // Yearly bonus (March)
            if (month === 2) {
                incomes.push({
                    user: userId,
                    title: 'Annual Bonus',
                    amount: incomeSources.Bonus.amount + randomBetween(-incomeSources.Bonus.variance, incomeSources.Bonus.variance),
                    category: 'Bonus',
                    type: 'one-time',
                    frequency: 'yearly',
                    date: new Date(year, month, 20),
                    description: 'Annual performance bonus'
                });
            }

            currentDate.setMonth(currentDate.getMonth() + 1);
        }

        await Income.insertMany(incomes);
        console.log(`✅ Created ${incomes.length} income records`);

        // Create budgets
        console.log('📊 Creating budgets...');
        const budgets = budgetAllocations.map(b => ({
            user: userId,
            ...b,
            isActive: true
        }));
        await Budget.insertMany(budgets);
        console.log(`✅ Created ${budgets.length} budget categories`);

        // Create investments with price history
        console.log('📈 Creating investment portfolio...');
        const investments = [];
        
        for (const inv of investmentPortfolio) {
            const purchaseDate = new Date(threeYearsAgo.getTime() + Math.random() * (now.getTime() - threeYearsAgo.getTime() - 365*24*60*60*1000));
            
            // Generate price history
            const priceHistory = [];
            let currentPrice = inv.purchasePrice;
            let historyDate = new Date(purchaseDate);
            
            while (historyDate <= now) {
                // Random price movement (-5% to +8%)
                const change = randomFloat(-0.05, 0.08);
                currentPrice = Math.round(currentPrice * (1 + change));
                priceHistory.push({
                    date: new Date(historyDate),
                    price: currentPrice
                });
                historyDate.setMonth(historyDate.getMonth() + 1);
            }

            // Generate dividends for stocks
            const dividends = [];
            if (inv.type === 'Stocks') {
                let divDate = new Date(purchaseDate);
                while (divDate <= now) {
                    if (divDate.getMonth() % 3 === 0) {
                        dividends.push({
                            date: new Date(divDate),
                            amount: Math.round(inv.quantity * randomBetween(5, 25))
                        });
                    }
                    divDate.setMonth(divDate.getMonth() + 3);
                }
            }

            investments.push({
                user: userId,
                name: inv.name,
                symbol: inv.symbol,
                type: inv.type,
                category: inv.category,
                purchasePrice: inv.purchasePrice,
                currentPrice: currentPrice,
                quantity: inv.quantity,
                purchaseDate,
                priceHistory,
                dividends,
                isActive: true
            });
        }

        await Investment.insertMany(investments);
        console.log(`✅ Created ${investments.length} investments`);

        // Create debts with payment history
        console.log('💳 Creating debt records...');
        const debts = [];

        for (const debt of debtPortfolio) {
            const startDate = new Date(threeYearsAgo.getTime() + Math.random() * 365 * 24 * 60 * 60 * 1000);
            
            // Generate payment history
            const payments = [];
            let balance = debt.principalAmount;
            let paymentDate = new Date(startDate);
            paymentDate.setMonth(paymentDate.getMonth() + 1);

            while (paymentDate <= now && balance > 0) {
                const monthlyInterest = (debt.interestRate / 100 / 12) * balance;
                const principalPaid = Math.max(debt.minimumPayment - monthlyInterest, 0);
                
                payments.push({
                    date: new Date(paymentDate),
                    amount: debt.minimumPayment,
                    principalPaid: Math.round(principalPaid),
                    interestPaid: Math.round(monthlyInterest)
                });

                balance -= principalPaid;
                paymentDate.setMonth(paymentDate.getMonth() + 1);
            }

            debts.push({
                user: userId,
                name: debt.name,
                type: debt.type,
                principalAmount: debt.principalAmount,
                currentBalance: Math.max(Math.round(balance), 0),
                interestRate: debt.interestRate,
                minimumPayment: debt.minimumPayment,
                dueDate: debt.dueDate,
                startDate,
                lender: debt.name.split(' - ')[1] || 'Bank',
                creditLimit: debt.creditLimit,
                payments,
                isActive: balance > 0
            });
        }

        await Debt.insertMany(debts);
        console.log(`✅ Created ${debts.length} debt records`);

        // Create financial goals with contribution history
        console.log('🎯 Creating financial goals...');
        const goals = [];

        for (const goal of financialGoals) {
            const startDate = new Date(threeYearsAgo);
            const targetDate = new Date(now.getFullYear() + 5, now.getMonth(), 1);
            
            // Generate contribution history
            const contributions = [];
            let currentAmount = 0;
            let contribDate = new Date(startDate);

            while (contribDate <= now) {
                // Add monthly contribution with some variance
                const contribution = goal.monthlyContribution + randomBetween(-2000, 3000);
                if (contribution > 0) {
                    contributions.push({
                        date: new Date(contribDate),
                        amount: contribution,
                        note: 'Monthly contribution'
                    });
                    currentAmount += contribution;
                }
                contribDate.setMonth(contribDate.getMonth() + 1);
            }

            goals.push({
                user: userId,
                name: goal.name,
                targetAmount: goal.targetAmount,
                currentAmount: Math.min(currentAmount, goal.targetAmount),
                category: goal.category,
                priority: goal.priority,
                startDate,
                targetDate,
                monthlyContribution: goal.monthlyContribution,
                contributions,
                color: goal.color,
                isCompleted: currentAmount >= goal.targetAmount,
                isActive: true
            });
        }

        await Goal.insertMany(goals);
        console.log(`✅ Created ${goals.length} financial goals`);

        // Create autopay entries
        console.log('🔄 Creating autopay entries...');
        const autopays = autopayBills.map(bill => ({
            user: userId,
            title: bill.title,
            amount: bill.amount,
            category: bill.category,
            frequency: bill.frequency,
            nextDueDate: new Date(now.getFullYear(), now.getMonth() + 1, randomBetween(1, 15)),
            isActive: true,
            description: `Auto-pay for ${bill.title}`
        }));

        await Autopay.insertMany(autopays);
        console.log(`✅ Created ${autopays.length} autopay entries`);

        // Summary
        console.log('\n========================================');
        console.log('🎉 DATABASE SEEDING COMPLETED!');
        console.log('========================================');
        console.log(`📧 User Email: tanishqshelar91@gmail.com`);
        console.log(`🔑 Password: Tanishq@123`);
        console.log('----------------------------------------');
        console.log(`💸 Expenses: ${expenses.length} records`);
        console.log(`💰 Income: ${incomes.length} records`);
        console.log(`📊 Budgets: ${budgets.length} categories`);
        console.log(`📈 Investments: ${investments.length} holdings`);
        console.log(`💳 Debts: ${debts.length} loans/cards`);
        console.log(`🎯 Goals: ${goals.length} financial goals`);
        console.log(`🔄 Autopay: ${autopays.length} subscriptions`);
        console.log('========================================\n');

        await mongoose.disconnect();
        console.log('✅ Disconnected from MongoDB Atlas');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
