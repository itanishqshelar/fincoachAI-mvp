const axios = require('axios');

const testExpenses = async () => {
    try {
        // 1. Login to get token
        const loginRes = await axios.post('http://localhost:5000/api/users/login', {
            email: 'test@example.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('Login Success. Token:', token.substring(0, 20) + '...');

        const config = {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };

        // 2. Create Expense
        const expenseRes = await axios.post('http://localhost:5000/api/expenses', {
            title: 'Lunch',
            amount: 15.50,
            category: 'Food',
            description: 'Lunch at cafe'
        }, config);
        console.log('Expense Created:', expenseRes.data);

        // 3. Get Expenses
        const getRes = await axios.get('http://localhost:5000/api/expenses', config);
        console.log('Expenses Fetched:', getRes.data.length, 'items');

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

testExpenses();
