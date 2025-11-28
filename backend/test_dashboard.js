require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/userModel');
const Expense = require('./models/expenseModel');
const Income = require('./models/incomeModel');
const Investment = require('./models/investmentModel');
const Debt = require('./models/debtModel');
const Goal = require('./models/goalModel');
const Budget = require('./models/budgetModel');

async function testDashboard() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Simulate the dashboard controller logic
    const user = await User.findOne({ email: 'tanishq.shelar365@gmail.com' });
    const userId = new mongoose.Types.ObjectId(user._id);
    
    console.log('=== USER ===');
    console.log('Name:', user.name);
    console.log('Balance:', user.balance);
    console.log('Monthly Income:', user.monthlyIncome);
    console.log('User ID:', userId.toString());

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    console.log('\n=== DATE RANGE ===');
    console.log('Start of Month:', startOfMonth);
    console.log('End of Month:', endOfMonth);

    // Get monthly expenses
    const monthlyExpenses = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startOfMonth, $lte: endOfMonth }
            }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    console.log('\n=== MONTHLY EXPENSES ===');
    console.log('Result:', monthlyExpenses);

    // Get monthly income
    const monthlyIncome = await Income.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startOfMonth, $lte: endOfMonth }
            }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    console.log('\n=== MONTHLY INCOME ===');
    console.log('Result:', monthlyIncome);

    // Get investments summary
    const investments = await Investment.find({ user: userId, isActive: true });
    console.log('\n=== INVESTMENTS ===');
    console.log('Count:', investments.length);
    let totalInvestmentValue = 0;
    investments.forEach(inv => {
        totalInvestmentValue += inv.currentPrice * inv.quantity;
        console.log(`  - ${inv.name}: ${inv.currentPrice} x ${inv.quantity} = ${inv.currentPrice * inv.quantity}`);
    });
    console.log('Total Value:', totalInvestmentValue);

    // Get debts summary
    const debts = await Debt.find({ user: userId, isActive: true });
    console.log('\n=== DEBTS ===');
    console.log('Count:', debts.length);
    let totalDebt = 0;
    debts.forEach(d => {
        totalDebt += d.currentBalance;
        console.log(`  - ${d.name}: ${d.currentBalance}`);
    });
    console.log('Total Debt:', totalDebt);

    // Get goals
    const goals = await Goal.find({ user: userId, isActive: true });
    console.log('\n=== GOALS ===');
    console.log('Count:', goals.length);
    goals.forEach(g => console.log(`  - ${g.name}: ${g.currentAmount}/${g.targetAmount}`));

    // Get budgets
    const budgets = await Budget.find({ user: userId, isActive: true });
    console.log('\n=== BUDGETS ===');
    console.log('Count:', budgets.length);
    budgets.forEach(b => console.log(`  - ${b.category}: ${b.limit}`));

    // Check all income records
    const allIncome = await Income.find({ user: userId });
    console.log('\n=== ALL INCOME RECORDS ===');
    console.log('Count:', allIncome.length);
    allIncome.slice(0, 3).forEach(i => console.log(`  - ${i.date}: ${i.amount} (${i.title})`));

    // Check all expense records
    const allExpenses = await Expense.find({ user: userId });
    console.log('\n=== ALL EXPENSE RECORDS ===');
    console.log('Count:', allExpenses.length);
    allExpenses.slice(0, 3).forEach(e => console.log(`  - ${e.date}: ${e.amount} (${e.title})`));

    await mongoose.disconnect();
    console.log('\nDone!');
}

testDashboard().catch(console.error);
