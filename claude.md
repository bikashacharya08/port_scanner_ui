# Advanced Port Scanner UI - Project Overview

This project is a high-performance, full-stack graphical port scanner designed for cybersecurity operations. It replaces traditional terminal output with a real-time, cyberpunk-themed visual dashboard.

## Architecture & Tech Stack

### 1. Backend (`backend/`)
- **Framework:** Python 3.10+ with `FastAPI` and `uvicorn`.
- **Scanner Core:** Built using raw asynchronous Python sockets (`asyncio` and `socket`) for zero external dependencies (no Nmap required) and blazing-fast execution.
- **Communication:** Uses WebSockets (`ws://`) to stream discovered open ports to the frontend the exact millisecond they are detected.
- **Containerization:** Dockerized using a lightweight python alpine/slim image.

### 2. Frontend (`frontend/`)
- **Framework:** React + Vite.
- **Styling:** CSS Modules / Tailwind (Cyberpunk Hacker aesthetic with neon greens, magentas, dark backgrounds, and monospace fonts).
- **Features:** 
  - Real-time WebSocket listener.
  - Interactive port grid (visualizing 65535 ports).
  - Target input and range selectors.
- **Containerization:** Dockerized using a multi-stage build (Node build -> Nginx serve).

### 3. Orchestration
- **Docker Compose:** A `docker-compose.yml` file is provided at the root to spin up both the FastAPI backend and the React frontend simultaneously with a single command.

## Setup & Execution

### Docker (Recommended)
Run the entire stack instantly:
```bash
docker-compose up --build
```
- Frontend will be available at `http://localhost:3000`
- Backend API will be available at `http://localhost:8000`

### Manual Development Setup
**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
