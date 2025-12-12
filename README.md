EcoTracker - Carbon Footprint Assistant
EcoTracker is a React-based web application designed to help individuals track, analyze, and reduce their daily carbon footprint. It features interactive charts, goal tracking with badges, weekly PDF reports, and Leafy AI—an intelligent assistant that provides personalized eco-insights.

Key Features
Interactive Dashboard: View real-time daily footprint totals with a dynamic chart that updates as you log activities.

Quick Logging: Easily log activities across 4 categories: Food, Transport, Energy, and Water. Includes dynamic dropdowns and custom item inputs.

Goals & Badges: Set custom reduction goals (e.g., "Reduce Beef by 10%") and earn badges like "First Log" and "Goal Setter" for your achievements.

Weekly Reports: Get a detailed breakdown of your weekly emissions with percentage comparisons to the previous week.

PDF Download: Download a professionally formatted weekly summary.

Leafy AI Assistant: A built-in AI companion that analyzes your specific data to provide:

AI Recommendations

Weekly Insights

Next Best Actions

Dark Mode: Fully supported dark theme for low-light usage.

Tech Stack
Frontend: React.js, Tailwind CSS, Lucide React (Icons), Chart.js (Data Visualization).

Backend: Java Spring Boot (REST API).

Connectivity: Ngrok (Secure tunneling for local development).

📦 Installation & Setup

1. Prerequisites
   Node.js installed.

The Backend Service running locally or via Ngrok.

2. Clone and Install
   Bash

# Clone the repository

git clone https://github.com/your-username/ecotrack.git

# Go into the project directory

cd ecotrack

# Install dependencies

npm install

3. Configure the Backend Connection
   This app connects to a backend service. If you are using Ngrok, you must update the BASE_URL in the service files.

Go to src/services/ and update BASE_URL in:

authService.js

logService.js

goalService.js

reportService.js

Example:

JavaScript

const BASE_URL = "https://your-ngrok-url.ngrok-free.dev/carbon-footprint-service/api/v1"; 4. Run the Application
Bash

npm start
Open http://localhost:3000 to view it in your browser.
