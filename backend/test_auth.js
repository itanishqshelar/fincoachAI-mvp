const axios = require('axios');

const testRegistration = async () => {
    try {
        const response = await axios.post('http://localhost:5000/api/users', {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        });
        console.log('Registration Success:', response.data);
    } catch (error) {
        console.error('Registration Error:', error.response ? error.response.data : error.message);
    }
};

testRegistration();
