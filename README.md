# FinCoachAI

Agentic AI-powered Financial Coaching Platform.

## Features

- **Financial Dashboard**: Track expenses, view spending breakdown by category, and see your total balance.
- **AI Financial Coach**: Get personalized financial advice and chat with an AI coach powered by Google Gemini.
- **Expense Tracking**: Add and manage your daily expenses.
- **Secure Authentication**: User login and signup with JWT security and Google OAuth 2.0.
- **Google Sign-In**: Secure one-click authentication with your Google account.

## Project Structure

- `frontend/`: React + Vite + Tailwind CSS + Recharts
- `backend/`: Node.js + Express + MongoDB + Google Generative AI + Passport.js

## Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB (running locally or via Atlas URI)
- Google Gemini API Key
- Google OAuth 2.0 Credentials (Client ID & Secret)

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. Configure OAuth consent screen if prompted
6. Select **Web application** as application type
7. Add authorized JavaScript origins:
   - `http://localhost:5173` (for development)
8. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback`
9. Copy the **Client ID** and **Client Secret**

### Setup

1.  **Backend Setup**

    ```bash
    cd backend
    npm install
    ```

    Create a `.env` file in the `backend/` directory:

    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    GEMINI_API_KEY=your_google_gemini_api_key
    GOOGLE_CLIENT_ID=your_google_client_id
    GOOGLE_CLIENT_SECRET=your_google_client_secret
    GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
    SESSION_SECRET=your_session_secret
    ```

    Start the server:

    ```bash
    npm run dev
    # OR
    node index.js
    ```

2.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    ```
    Create a `.env` file in the `frontend/` directory:
    ```env
    VITE_GOOGLE_CLIENT_ID=your_google_client_id
    ```
    Start the development server:
    ```bash
    npm run dev
    ```
    Access the app at `http://localhost:5173`.

## Testing

- **Backend Tests**:
  - `node test_ai.js`: Verifies the AI advice generation.
  - `node test_chat.js`: Verifies the AI chat functionality.
