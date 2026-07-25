# AI StudyHub

An AI-powered educational web application that helps students learn smarter through intelligent chat assistance, document summarization, and interactive quizzes.

## Features

- **AI Chat Assistant** -- Ask any educational question and get AI-generated responses. The system classifies your query and routes it to the most suitable AI model.
- **Document Summarization** -- Upload PDFs or images and receive AI-generated study notes instantly.
- **Learning Sessions** -- Interactive "teach then quiz" system. Learn a topic, take a mini-quiz, and track your scores and achievements.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router DOM 7, Vite 8 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | bcrypt, JSON Web Tokens |
| AI APIs | OpenRouter, Groq (Llama 3.3 70B), Google Gemini |

## Project Structure

```
ai_assissted_website/
├── src/                    # Frontend (React)
│   ├── homepage.jsx        # Landing page
│   ├── signuppage.jsx      # Registration
│   ├── loginpage.jsx       # Login
│   ├── dashboardmain.jsx   # Dashboard shell
│   ├── ai.jsx              # AI Chat component
│   ├── uploads.jsx         # File upload & summarization
│   ├── progress.jsx        # Learning sessions & quizzes
│   └── protectedroute.jsx  # Auth route guard
├── backend/
│   ├── main.js             # Express server (port 8000)
│   ├── router/routes.js    # API routes
│   ├── database/database.js # MongoDB connection & schema
│   └── collector/          # Request handlers
├── public/                 # Static assets
└── package.json
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) running locally on `mongodb://127.0.0.1:27017`

### Installation

```bash
git clone https://github.com/your-username/ai_assissted_website.git
cd ai_assissted_website
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
OPEN_ROUTER=your_openrouter_api_key
GUARDRAIL=your_enkrypt_guardrail_key
GOOGLE_GEMINI_API=your_google_gemini_key
GROQ_API_KEY=your_groq_api_key
JWT_TOKEN=your_jwt_secret
OPENAI_API_KEY=your_openai_key
```

### Running the App

```bash
npm run dev
```

This starts both the frontend (http://localhost:5173) and backend (http://localhost:8000) concurrently.

| Command | Description |
|---|---|
| `npm run dev` | Start frontend + backend together |
| `npm run frontend` | Start Vite dev server only |
| `npm run backend` | Start Express server only |
| `npm run build` | Create production build |
| `npm run lint` | Run ESLint |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/signup` | Register a new user |
| POST | `/login` | Authenticate user |
| POST | `/dashboard` | Chat, file upload, or AI interaction |
| POST | `/progress` | Start session, submit answers, get stats |

## Achievement System

| Badge | Requirement |
|---|---|
| First Steps | 5 correct answers |
| Knowledge Seeker | 15 correct answers |
| Master Learner | 30 correct answers |
| Multi-Topic Pro | Score >= 50 in 3+ topics |

## License

This project is for educational purposes.
