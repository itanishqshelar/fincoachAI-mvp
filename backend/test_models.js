const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        console.log('Checking available models...');
        // Note: The Node.js SDK doesn't have a direct listModels method exposed easily in all versions, 
        // but we can try a simple generation with a known model to test the key.
        // Or we can try to use the model manager if available.

        // Let's try to generate content with gemini-2.5-flash first to see the specific error
        console.log('Testing gemini-2.5-flash...');
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent("Hello");
        console.log('gemini-2.5-flash works!');
        console.log(result.response.text());

    } catch (error) {
        console.error('Error testing model:', error.message);
        if (error.response) {
            console.error('Error details:', JSON.stringify(error.response, null, 2));
        }
    }
}

listModels();
