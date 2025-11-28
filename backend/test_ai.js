const axios = require('axios');

const testAI = async () => {
    try {
        // 1. Login to get token
        const loginRes = await axios.post('http://localhost:5000/api/users/login', {
            email: 'test@example.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('Login Success.');

        const config = {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };

        // 2. Get AI Advice
        console.log('Requesting AI Advice...');
        const aiRes = await axios.post('http://localhost:5000/api/ai/advice', {}, config);
        console.log('AI Advice:', aiRes.data.advice);

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

testAI();
