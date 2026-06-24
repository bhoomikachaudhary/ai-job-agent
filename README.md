# AI Job Agent 🤖

An AI-powered job hunting pipeline that helps you discover jobs, evaluate opportunities using AI, generate personalized cover letters, and track your applications in one place.

---

## Features

### 🔍 Job Search

* Search jobs using JSearch API via RapidAPI
* Find Software Engineer, Frontend, Backend, Full Stack, Java, React, and other roles
* Supports keyword and location-based searches
* Mock data available for testing without API keys

### 🎯 AI Job Matching

* Powered by Google Gemini
* Analyzes your profile, skills, projects, and preferences
* Assigns a match score (0–100) for every job
* Provides reasoning behind each score

### ✍️ AI Cover Letter Generator

* Generates personalized cover letters for each job
* Uses your profile information and project experience
* Ready to copy, edit, and submit

### 📊 Application Tracker

Track applications through different stages:

* Saved
* Applied
* Interview Scheduled
* Interview Completed
* Offer Received
* Rejected

### 👤 Profile Management

Store:

* Skills
* Education
* Experience
* Preferred Locations
* Preferred Job Roles
* Projects
* Resume Information

The AI uses this profile to improve matching accuracy.

---

# Tech Stack

## Frontend

* React 18
* Vite
* React Router
* Axios
* Tailwind CSS (optional)

## Backend

* Node.js
* Express.js
* Mongoose

## Database

* MongoDB Atlas

## AI

* Google Gemini 2.5 Flash

## Job Search

* JSearch API (RapidAPI)

---

# Project Structure

```text
ai-job-agent/
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── services/
│   │   ├── geminiService.js
│   │   └── jobSearch.js
│   ├── config/
│   ├── server.js
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

# Quick Start

## 1. Clone Repository

```bash
git clone https://github.com/bhoomikchaudhary/ai-job-agent.git

cd ai-job-agent
```

---

## 2. Install Dependencies

### Backend

```bash
cd backend

npm install
```

### Frontend

```bash
cd ../frontend

npm install
```

---

## 3. Configure Environment Variables

Create:

```bash
backend/.env
```

Add:

```env
PORT=5000

MONGODB_URI=mongodb://localhost:27017/ai-job-agent

GEMINI_API_KEY=your_gemini_api_key

RAPIDAPI_KEY=your_rapidapi_key

USE_MOCK_DATA=true
```

### Notes

* Set `USE_MOCK_DATA=true` if you do not have API keys yet.
* Set `USE_MOCK_DATA=false` once Gemini and JSearch are configured.
* MongoDB Atlas free tier works perfectly.

---

# Getting API Keys

## Gemini API Key

1. Visit Google AI Studio
2. Sign in
3. Create API Key
4. Copy the generated key

---

## JSearch API Key

1. Create a RapidAPI account
2. Subscribe to JSearch API
3. Copy your RapidAPI key

---

# Run Application

## Terminal 1

```bash
cd backend

npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

---

## Terminal 2

```bash
cd frontend

npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

# API Endpoints

## Profile

### Create Profile

```http
POST /api/profile
```

### Get Profile

```http
GET /api/profile/:id
```

---

## Jobs

### Search Jobs

```http
GET /api/jobs/search?q=java developer
```

Returns:

```json
[
  {
    "job_title": "Java Developer",
    "employer_name": "Company",
    "job_city": "Delhi",
    "job_apply_link": "..."
  }
]
```

---

## AI Matching

### Score Job

```http
POST /api/jobs/score
```

Request:

```json
{
  "profileId": "123",
  "jobId": "456"
}
```

Response:

```json
{
  "score": 89,
  "reason": "Strong Java, Spring Boot and React match."
}
```

---

## Cover Letter

### Generate Cover Letter

```http
POST /api/jobs/cover-letter
```

Response:

```json
{
  "coverLetter": "Dear Hiring Manager..."
}
```

---

## Applications

### Create Application

```http
POST /api/applications
```

### Update Status

```http
PATCH /api/applications/:id
```

### Get Applications

```http
GET /api/applications
```

---

# AI Workflow

```text
User Profile
      ↓
Search Jobs
      ↓
Gemini Analysis
      ↓
Match Score
      ↓
Generate Cover Letter
      ↓
Apply
      ↓
Track Application
```

---

# Mock Mode

When:

```env
USE_MOCK_DATA=true
```

The system:

* Uses sample job listings
* Returns sample AI scores
* Generates sample cover letters
* Allows complete frontend testing

No API keys required.

---

# Future Roadmap

## Resume Upload & Parsing

* PDF Resume Upload
* Automatic Skill Extraction
* Education Extraction
* Experience Extraction

## Job Alerts

* Daily Job Notifications
* Email Alerts
* SMS Alerts

## Smart Recommendations

* AI Suggested Jobs
* Skill Gap Analysis
* Learning Recommendations

## Analytics Dashboard

* Applications Sent
* Interview Rate
* Offer Rate
* Success Metrics

## Auto Apply

* Easy Apply Detection
* Form Autofill
* Playwright Integration

## Multi-AI Support

* Gemini Flash
* Gemini Pro
* OpenAI GPT
* Local LLM Support

---

# Deployment

## Frontend

Deploy on:

* Vercel
* Netlify

## Backend

Deploy on:

* Render
* Railway
* VPS

## Database

Use:

* MongoDB Atlas Free Tier

---

# License

MIT License

Feel free to fork, modify, and build upon this project.

---

# Author

Built with ❤️ for job seekers who want AI-assisted job hunting.

Good luck with your job search! 🚀
