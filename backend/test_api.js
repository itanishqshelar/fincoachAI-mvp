const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function testAPI() {
    // Generate a valid token
    const token = jwt.sign({ id: '6926b3facbfb93408f1c3769' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    
    console.log('Testing Dashboard API...\n');
    
    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    try {
        const response = await axios.get('http://localhost:5000/api/dashboard', config);
        console.log('=== DASHBOARD RESPONSE ===');
        console.log('Balance:', response.data.balance);
        console.log('Monthly Income:', response.data.monthlyIncome);
        console.log('Monthly Expenses:', response.data.monthlyExpenses);
        console.log('Net Worth:', response.data.netWorth);
        console.log('Investment Value:', response.data.totalInvestmentValue);
        console.log('Total Debt:', response.data.totalDebt);
        console.log('Budget Status Count:', response.data.budgetStatus?.length);
        console.log('Monthly Trends Count:', response.data.monthlyTrends?.length);
        console.log('Income Trends Count:', response.data.incomeTrends?.length);
        
        console.log('\n=== INVESTMENTS API ===');
        const invRes = await axios.get('http://localhost:5000/api/investments/portfolio', config);
        console.log('Total Current Value:', invRes.data.totalCurrentValue);
        console.log('By Type:', invRes.data.byType?.map(t => `${t.type}: ${t.value}`).join(', '));

        console.log('\n=== DEBTS API ===');
        const debtRes = await axios.get('http://localhost:5000/api/debts/summary', config);
        console.log('Total Debt:', debtRes.data.totalDebt);
        console.log('By Type:', debtRes.data.byType?.map(t => `${t.type}: ${t.balance}`).join(', '));

        console.log('\n=== GOALS API ===');
        const goalRes = await axios.get('http://localhost:5000/api/goals/summary', config);
        console.log('Overall Progress:', goalRes.data.overallProgress);
        console.log('Distribution:', goalRes.data.distribution?.map(g => `${g.name}: ${g.progress}%`).join(', '));
        
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
}

testAPI();
