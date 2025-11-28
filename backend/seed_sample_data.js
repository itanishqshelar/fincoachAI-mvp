const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/userModel');
const Expense = require('./models/expenseModel');

dotenv.config();

const seedData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/fincoachAI');
        console.log('MongoDB Connected');

        // Find the user by email
        const user = await User.findOne({ email: 'tanishq.shelar365@gmail.com' });
        
        if (!user) {
            console.log('User with email tanishq.shelar365@gmail.com not found. Please register first.');
            process.exit(1);
        }

        console.log(`Found user: ${user.name} (${user.email})`);

        // Update user financial settings using updateOne to bypass pre-save hook
        await User.updateOne(
            { _id: user._id },
            {
                $set: {
                    balance: 75000,
                    monthlyIncome: 85000,
                    savingsGoal: 20000,
                    currency: 'INR'
                }
            }
        );
        console.log('Updated user financial settings');

        // Delete existing expenses for this user
        await Expense.deleteMany({ user: user._id });
        console.log('Cleared existing expenses');

        // Create sample expenses for the last 3 months
        const today = new Date();
        const sampleExpenses = [
            // November 2025
            { title: 'Grocery Shopping', amount: 4500, category: 'Food', date: new Date(2025, 10, 25), description: 'Weekly groceries' },
            { title: 'Electricity Bill', amount: 2200, category: 'Utilities', date: new Date(2025, 10, 20), description: 'Monthly electricity' },
            { title: 'Netflix Subscription', amount: 649, category: 'Entertainment', date: new Date(2025, 10, 15), description: 'Monthly subscription' },
            { title: 'Uber Rides', amount: 1500, category: 'Transport', date: new Date(2025, 10, 18), description: 'Office commute' },
            { title: 'Doctor Visit', amount: 1000, category: 'Healthcare', date: new Date(2025, 10, 10), description: 'Regular checkup' },
            { title: 'Restaurant Dinner', amount: 2500, category: 'Food', date: new Date(2025, 10, 22), description: 'Birthday dinner' },
            { title: 'Mobile Recharge', amount: 599, category: 'Utilities', date: new Date(2025, 10, 5), description: 'Monthly recharge' },
            { title: 'Online Shopping', amount: 3500, category: 'Other', date: new Date(2025, 10, 12), description: 'Amazon purchase' },
            
            // October 2025
            { title: 'Grocery Shopping', amount: 5200, category: 'Food', date: new Date(2025, 9, 28), description: 'Weekly groceries' },
            { title: 'Electricity Bill', amount: 2100, category: 'Utilities', date: new Date(2025, 9, 20), description: 'Monthly electricity' },
            { title: 'Netflix Subscription', amount: 649, category: 'Entertainment', date: new Date(2025, 9, 15), description: 'Monthly subscription' },
            { title: 'Uber Rides', amount: 1800, category: 'Transport', date: new Date(2025, 9, 25), description: 'Office commute' },
            { title: 'Gym Membership', amount: 2500, category: 'Healthcare', date: new Date(2025, 9, 1), description: 'Monthly gym' },
            { title: 'Restaurant Lunch', amount: 1200, category: 'Food', date: new Date(2025, 9, 15), description: 'Team lunch' },
            { title: 'Internet Bill', amount: 999, category: 'Utilities', date: new Date(2025, 9, 10), description: 'Broadband' },
            { title: 'Movie Tickets', amount: 800, category: 'Entertainment', date: new Date(2025, 9, 20), description: 'Weekend movie' },
            
            // September 2025
            { title: 'Grocery Shopping', amount: 4800, category: 'Food', date: new Date(2025, 8, 25), description: 'Weekly groceries' },
            { title: 'Electricity Bill', amount: 1900, category: 'Utilities', date: new Date(2025, 8, 20), description: 'Monthly electricity' },
            { title: 'Netflix Subscription', amount: 649, category: 'Entertainment', date: new Date(2025, 8, 15), description: 'Monthly subscription' },
            { title: 'Metro Card Recharge', amount: 1000, category: 'Transport', date: new Date(2025, 8, 5), description: 'Monthly metro' },
            { title: 'Medicines', amount: 750, category: 'Healthcare', date: new Date(2025, 8, 10), description: 'Monthly medicines' },
            { title: 'Coffee Shop', amount: 450, category: 'Food', date: new Date(2025, 8, 18), description: 'Starbucks' },
            { title: 'Gas Cylinder', amount: 950, category: 'Utilities', date: new Date(2025, 8, 12), description: 'LPG refill' },
            { title: 'Spotify Premium', amount: 119, category: 'Entertainment', date: new Date(2025, 8, 1), description: 'Music subscription' },
        ];

        // Add user reference to each expense
        const expensesWithUser = sampleExpenses.map(expense => ({
            ...expense,
            user: user._id
        }));

        // Insert all expenses
        await Expense.insertMany(expensesWithUser);
        console.log(`Created ${sampleExpenses.length} sample expenses`);

        console.log('\n=== Sample Data Summary ===');
        console.log(`User: ${user.name} (${user.email})`);
        console.log(`Current Balance: INR ${user.balance.toLocaleString()}`);
        console.log(`Monthly Income: INR ${user.monthlyIncome.toLocaleString()}`);
        console.log(`Total Expenses Created: ${sampleExpenses.length}`);
        console.log('\nSeed data created successfully!');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
