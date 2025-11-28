require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/userModel');
const Investment = require('./models/investmentModel');
const Debt = require('./models/debtModel');
const Income = require('./models/incomeModel');

async function check() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    const users = await User.find({});
    console.log('\n=== ALL USERS ===');
    for (const u of users) {
        console.log(`${u.email} | ${u.name} | Balance: ${u.balance}`);
        
        const invs = await Investment.countDocuments({ user: u._id });
        const debts = await Debt.countDocuments({ user: u._id });
        const income = await Income.countDocuments({ user: u._id });
        console.log(`  -> Investments: ${invs}, Debts: ${debts}, Income: ${income}`);
    }
    
    await mongoose.disconnect();
    process.exit(0);
}

check();
