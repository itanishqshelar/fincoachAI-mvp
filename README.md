# FinCoachAI

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)

Agentic AI-powered Financial Coaching Platform designed to help users manage their finances through intelligent insights and personalized advice.

<img width="1918" height="1079" alt="Screenshot 2025-11-29 054415" src="https://github.com/user-attachments/assets/8286ef61-f393-4b04-8ec9-b7b1edbb4fa4" />

<img width="1919" height="1079" alt="Screenshot 2025-11-29 060322" src="https://github.com/user-attachments/assets/ff79850b-a44b-4767-b098-3b219eab5cb1" />

## Overview

FinCoachAI combines traditional financial management tools with advanced AI capabilities. Users can track expenses, manage budgets, and receive real-time financial coaching from an AI agent powered by Google's Gemini model. The platform ensures secure access via Google OAuth and provides a comprehensive dashboard for financial health monitoring.

## Key Features

*   **Financial Dashboard**
    Visualize spending habits, track total balance, and view categorical breakdowns of expenses through interactive charts.

*   **AI Financial Coach**
    Engage with an intelligent assistant for personalized financial advice, budget planning, and investment queries, powered by Google Gemini.

*   **Expense & Budget Management**
    Seamlessly add daily expenses, set monthly budgets, and monitor progress to stay on track with financial goals.

*   **Secure Authentication**
    Robust security implementation using JWT and Google OAuth 2.0 for safe and easy login/signup experiences.

*   **Investment Portfolio**
    Track investments and analyze portfolio performance over time.

## Technology Stack

### Frontend
*   **Framework:** React (Vite)
*   **Styling:** Tailwind CSS
*   **Visualization:** Recharts
*   **State Management:** React Context API

### Backend
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Database:** MongoDB (Mongoose ODM)
*   **AI Integration:** Google Generative AI SDK
*   **Authentication:** Passport.js (Google Strategy), JWT

## Getting Started

Follow these steps to set up the project locally.

### Prerequisites

Ensure the following are installed on your system:
*   Node.js (v16 or higher)
*   MongoDB (Local instance or Atlas URI)

### Environment Configuration

You will need API keys for Google Gemini and Google OAuth.

1.  **Google Cloud Console Setup**
    *   Create a project in the Google Cloud Console.
    *   Navigate to **APIs & Services > Credentials**.
    *   Create **OAuth client ID** credentials.
    *   Set **Authorized JavaScript origins** to `http://localhost:5173`.
    *   Set **Authorized redirect URIs** to `http://localhost:5000/api/auth/google/callback`.

2.  **Backend Configuration**
    Create a `.env` file in the `backend/` directory with the following variables:

    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret_key
    GOOGLE_CLIENT_ID=your_google_client_id
    GOOGLE_CLIENT_SECRET=your_google_client_secret
    GEMINI_API_KEY=your_gemini_api_key
    CLIENT_URL=http://localhost:5173
    ```

### Installation & Run

**1. Backend Setup**

Navigate to the backend directory, install dependencies, and start the server.

```bash
cd backend
npm install
npm run dev
```

**2. Frontend Setup**

Open a new terminal, navigate to the frontend directory, install dependencies, and start the application.

```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173`.

## Project Structure

```text
fincoach-ai/
 backend/                 # Node.js & Express API
    config/             # Configuration files (Passport, DB)
    controllers/        # Route controllers
    middleware/         # Custom middleware (Auth)
    models/             # Mongoose models
    routes/             # API routes
    utils/              # Utility functions

 frontend/               # React Application
     src/
        components/     # Reusable UI components
        context/        # Global state context
        hooks/          # Custom React hooks
        pages/          # Application pages
        services/       # API service calls
     public/             # Static assets
```

## License

This project is licensed under the ISC License.
