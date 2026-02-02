# 🚀 Quick Start Guide

## How to Run the Application

### 1. Start the Backend Server

Open a terminal in the `backend` directory and run:

```bash
cd backend
npm start
```

You should see:
```
==================================================
Student Feedback Management System - Backend
==================================================
Server running on http://localhost:3000
API endpoints available at http://localhost:3000/api
==================================================
```

**Keep this terminal window open** - the server must be running for the application to work.

### 2. Open the Frontend

Simply open `frontend/index.html` in your web browser:
- Double-click the file, or
- Right-click → Open with → Your preferred browser

**Alternative:** Use a local development server:
```bash
# Using Python 3
cd frontend
python -m http.server 8000
# Then open http://localhost:8000 in your browser
```

## Using the Application

### As a Student

1. The **Submit Feedback** tab is active by default
2. Fill in your details:
   - **Name**: Your full name
   - **Subject**: Topic of feedback (e.g., "Course Quality", "Infrastructure")
   - **Feedback**: Your detailed message
3. Click **Submit Feedback**
4. You'll see a success message when submitted

### As an Administrator

1. Click the **Admin Dashboard** tab
2. View all submitted feedback
3. Click **Refresh Feedback** to load latest submissions
4. Each feedback shows:
   - Student name
   - Subject category
   - Feedback message
   - Submission timestamp

## Testing the API Directly

You can test the API using PowerShell:

```powershell
# Submit feedback
Invoke-RestMethod -Uri "http://localhost:3000/api/feedback" -Method Post -ContentType "application/json" -Body '{"name":"Test User","subject":"Testing","feedback":"This is a test message"}'

# Get all feedback
Invoke-RestMethod -Uri "http://localhost:3000/api/feedback" -Method Get

# Get statistics
Invoke-RestMethod -Uri "http://localhost:3000/api/stats" -Method Get
```

## Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.

## Troubleshooting

**Problem:** Frontend can't connect to backend
- **Solution:** Make sure the backend server is running on port 3000

**Problem:** Port 3000 is already in use
- **Solution:** Stop other applications using port 3000, or modify the PORT in `backend/server.js`

**Problem:** npm install fails
- **Solution:** Make sure Node.js v14+ is installed. Run `node --version` to check.

---

**Note:** All feedback data is stored in memory and will be lost when the server restarts. This is intentional for the demonstration version.
