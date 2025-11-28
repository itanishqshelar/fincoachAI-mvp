const axios = require('axios');

const testChat = async () => {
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

        // 2. Send Chat Message
        console.log('Sending Chat Message...');
        const chatRes = await axios.post('http://localhost:5000/api/ai/chat', {
            message: "How can I save more money on food?"
        }, config);

        console.log('AI Response:', chatRes.data.message);

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

testChat();
