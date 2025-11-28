require('dotenv').config();
const mongoose = require('mongoose');

const Investment = require('./models/investmentModel');
const Debt = require('./models/debtModel');
const Goal = require('./models/goalModel');
const Income = require('./models/incomeModel');
const Expense = require('./models/expenseModel');
const Budget = require('./models/budgetModel');
const User = require('./models/userModel');

const userId = new mongoose.Types.ObjectId('6926b3facbfb93408f1c3769'); // John Doe

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected, seeding data for John Doe...');
        
        // Clear existing data for this user
        await Investment.deleteMany({ user: userId });
        await Debt.deleteMany({ user: userId });
        await Goal.deleteMany({ user: userId });
        await Income.deleteMany({ user: userId });
        await Expense.deleteMany({ user: userId });
        await Budget.deleteMany({ user: userId });
        
        // Update user balance
        await User.findByIdAndUpdate(userId, { balance: 285000, monthlyIncome: 95000 });
        console.log('Updated user balance');
        
        // Create investments
        const investments = [
            { user: userId, name: 'Reliance Industries', symbol: 'RELIANCE', type: 'Stocks', category: 'Large Cap', purchasePrice: 2100, currentPrice: 2850, quantity: 50, purchaseDate: new Date('2023-01-15'), isActive: true },
            { user: userId, name: 'HDFC Bank', symbol: 'HDFCBANK', type: 'Stocks', category: 'Large Cap', purchasePrice: 1450, currentPrice: 1620, quantity: 40, purchaseDate: new Date('2023-03-20'), isActive: true },
            { user: userId, name: 'SBI Bluechip Fund', symbol: 'SBIBC', type: 'Mutual Funds', category: 'Large Cap', purchasePrice: 55, currentPrice: 68, quantity: 500, purchaseDate: new Date('2022-06-10'), isActive: true },
            { user: userId, name: 'ICICI Prudential', symbol: 'ICICI', type: 'Mutual Funds', category: 'Mid Cap', purchasePrice: 120, currentPrice: 145, quantity: 300, purchaseDate: new Date('2023-02-10'), isActive: true },
            { user: userId, name: 'Digital Gold', symbol: 'GOLD', type: 'Gold', category: 'Commodity', purchasePrice: 5500, currentPrice: 6200, quantity: 10, purchaseDate: new Date('2022-11-05'), isActive: true },
            { user: userId, name: 'Real Estate REIT', symbol: 'REIT', type: 'Real Estate', category: 'Other', purchasePrice: 350, currentPrice: 385, quantity: 100, purchaseDate: new Date('2023-05-20'), isActive: true },
            { user: userId, name: 'Bitcoin', symbol: 'BTC', type: 'Crypto', category: 'Other', purchasePrice: 25000, currentPrice: 32000, quantity: 0.5, purchaseDate: new Date('2023-08-15'), isActive: true }
        ];
        await Investment.insertMany(investments);
        console.log('✅ Created investments');
        
        // Create debts
        const debts = [
            { user: userId, name: 'Home Loan', type: 'Mortgage', principalAmount: 3500000, currentBalance: 2800000, interestRate: 8.5, minimumPayment: 35000, dueDate: 5, startDate: new Date('2021-01-15'), isActive: true },
            { user: userId, name: 'Car Loan', type: 'Car Loan', principalAmount: 800000, currentBalance: 450000, interestRate: 9.2, minimumPayment: 18000, dueDate: 10, startDate: new Date('2022-06-20'), isActive: true },
            { user: userId, name: 'Credit Card', type: 'Credit Card', principalAmount: 150000, currentBalance: 45000, interestRate: 18, minimumPayment: 5000, dueDate: 15, startDate: new Date('2022-01-01'), creditLimit: 200000, isActive: true },
            { user: userId, name: 'Personal Loan', type: 'Personal Loan', principalAmount: 300000, currentBalance: 180000, interestRate: 12, minimumPayment: 12000, dueDate: 20, startDate: new Date('2023-03-10'), isActive: true }
        ];
        await Debt.insertMany(debts);
        console.log('✅ Created debts');
        
        // Create goals
        const goals = [
            { user: userId, name: 'Emergency Fund', targetAmount: 500000, currentAmount: 320000, targetDate: new Date('2025-12-31'), category: 'Emergency Fund', priority: 'High', isActive: true },
            { user: userId, name: 'Vacation Fund', targetAmount: 200000, currentAmount: 85000, targetDate: new Date('2025-06-30'), category: 'Travel', priority: 'Medium', isActive: true },
            { user: userId, name: 'New Car', targetAmount: 1200000, currentAmount: 450000, targetDate: new Date('2026-12-31'), category: 'Car', priority: 'Medium', isActive: true },
            { user: userId, name: 'Retirement', targetAmount: 10000000, currentAmount: 1500000, targetDate: new Date('2045-01-01'), category: 'Retirement', priority: 'High', isActive: true }
        ];
        await Goal.insertMany(goals);
        console.log('✅ Created goals');
        
        // Create budgets (using valid categories from schema: 'Food', 'Transport', 'Utilities', 'Entertainment', 'Healthcare', 'Shopping', 'Personal', 'Education', 'Travel', 'Other')
        const budgets = [
            { user: userId, category: 'Food', limit: 15000, period: 'monthly', isActive: true },
            { user: userId, category: 'Transport', limit: 8000, period: 'monthly', isActive: true },
            { user: userId, category: 'Entertainment', limit: 5000, period: 'monthly', isActive: true },
            { user: userId, category: 'Shopping', limit: 10000, period: 'monthly', isActive: true },
            { user: userId, category: 'Utilities', limit: 20000, period: 'monthly', isActive: true },
            { user: userId, category: 'Healthcare', limit: 5000, period: 'monthly', isActive: true }
        ];
        await Budget.insertMany(budgets);
        console.log('✅ Created budgets');
        
        // Create income records for past 12 months
        const incomes = [];
        for (let i = 0; i < 12; i++) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            date.setDate(1);
            incomes.push({ user: userId, title: 'Monthly Salary', amount: 95000, category: 'Salary', type: 'recurring', date, source: 'Salary', isRecurring: true });
            if (i % 3 === 0) {
                const freelanceDate = new Date(date);
                freelanceDate.setDate(15);
                incomes.push({ user: userId, title: 'Freelance Work', amount: 25000 + Math.floor(Math.random() * 15000), category: 'Freelance', type: 'one-time', date: freelanceDate, source: 'Freelance', isRecurring: false });
            }
            if (i % 4 === 0) {
                const divDate = new Date(date);
                divDate.setDate(20);
                incomes.push({ user: userId, title: 'Dividend Income', amount: 5000 + Math.floor(Math.random() * 3000), category: 'Dividends', type: 'one-time', date: divDate, source: 'Dividends', isRecurring: false });
            }
        }
        await Income.insertMany(incomes);
        console.log('✅ Created income records:', incomes.length);
        
        // Create expenses for past 12 months (using valid categories: 'Food', 'Transport', 'Housing', 'Utilities', 'Entertainment', 'Healthcare', 'Savings', 'Shopping', 'Personal', 'Education', 'Travel', 'Other')
        const categories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 'Healthcare', 'Education', 'Other', 'Housing', 'Personal'];
        const expenses = [];
        for (let i = 0; i < 12; i++) {
            const monthDate = new Date();
            monthDate.setMonth(monthDate.getMonth() - i);
            
            // 25-35 expenses per month
            const numExpenses = 25 + Math.floor(Math.random() * 10);
            for (let j = 0; j < numExpenses; j++) {
                const cat = categories[Math.floor(Math.random() * categories.length)];
                const day = 1 + Math.floor(Math.random() * 28);
                let amount;
                
                // Vary amounts by category
                switch(cat) {
                    case 'Utilities': amount = 1000 + Math.floor(Math.random() * 5000); break;
                    case 'Housing': amount = 500 + Math.floor(Math.random() * 2000); break;
                    case 'Food': amount = 100 + Math.floor(Math.random() * 800); break;
                    case 'Transport': amount = 100 + Math.floor(Math.random() * 1500); break;
                    case 'Entertainment': amount = 200 + Math.floor(Math.random() * 2000); break;
                    case 'Shopping': amount = 500 + Math.floor(Math.random() * 5000); break;
                    case 'Healthcare': amount = 200 + Math.floor(Math.random() * 3000); break;
                    default: amount = 100 + Math.floor(Math.random() * 2000);
                }
                
                expenses.push({
                    user: userId,
                    title: cat + ' - ' + ['Purchase', 'Payment', 'Bill', 'Expense'][Math.floor(Math.random() * 4)],
                    amount,
                    category: cat,
                    date: new Date(monthDate.getFullYear(), monthDate.getMonth(), day)
                });
            }
        }
        await Expense.insertMany(expenses);
        console.log('✅ Created expense records:', expenses.length);
        
        console.log('\n🎉 Done! Data seeded successfully for John Doe');
        console.log('   - 7 investments');
        console.log('   - 4 debts');
        console.log('   - 4 goals');
        console.log('   - 6 budgets');
        console.log('   - ' + incomes.length + ' income records');
        console.log('   - ' + expenses.length + ' expense records');
        
        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

seedData();
