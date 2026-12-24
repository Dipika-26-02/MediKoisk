# MediKiosk
AI-powered multilingual patient case-taking and medical document digitization platform.

### Live Demo Notice
https://medikoisk-1.onrender.com
open this link to directly run the software.

**Note:** The backend is hosted on Render's free tier. If the application has been inactive for some time, the backend may temporarily go to sleep.

When accessing the application for the first time, please allow approximately 30–60 seconds for the backend to wake up and become available.

Thank you for your patience!
# MediKiosk – Installation & Setup Guide

This guide explains how to set up and run MediKiosk locally on a Windows system.

## 1. Prerequisites

Before running the project, install the following:

| Software | Purpose |
|---|---|
| Visual Studio Code | Code editor |
| Python 3.13 | Backend development |
| Node.js (22 LTS or newer) | Frontend runtime |
| Git | Clone the repository |
| Web Browser | Access the application |

### Download Links

- Visual Studio Code: https://code.visualstudio.com/
- Python: https://www.python.org/downloads/
- Node.js: https://nodejs.org/
- Git: https://git-scm.com/downloads

**Important:** During Python installation, enable the **"Add Python to PATH"** option.

After installation, verify the setup using the VS Code terminal:

```powershell
python --version
node --version
npm --version
git --version
```

## 2. Clone the Repository

Open VS Code and launch its integrated terminal.

Run:

```powershell
git clone https://github.com/Dipika-26-02/MediKiosk.git
```

Navigate into the project:

```powershell
cd MediKiosk
```

Open the project in VS Code:

```powershell
code .
```

Alternatively, open the cloned folder manually in VS Code.

## 3. Backend Setup (FastAPI)

The backend is developed using Python and FastAPI.

### Step 1: Create a Virtual Environment

From the project root directory, run:

```powershell
python -m venv .venv
```

### Step 2: Install Backend Dependencies

Activate the virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, use the virtual environment's Python executable directly.

Install the required packages:

```powershell
python -m pip install --upgrade pip
python -m pip install fastapi "uvicorn[standard]" python-multipart python-dotenv httpx sarvamai
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root directory.

Add the required credentials:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_key
SARVAM_API_KEY=your_sarvam_api_key
```

Replace the placeholders with valid credentials.

**Important:**
- Supabase is used for database storage.
- Sarvam AI is used for AI-powered multilingual voice and language processing.
- Never upload the `.env` file or API keys to GitHub.
- The environment variable names must match those used in the backend code.

### Step 4: Start the Backend Server

From the project root directory, run:

```powershell
python -m uvicorn backend.app.main:app --reload
```

If the virtual environment is not activated, use:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload
```

The backend will run at:

http://127.0.0.1:8000

To access the interactive API documentation:

http://127.0.0.1:8000/docs

Keep this terminal running.

## 4. Frontend Setup (React + Vite)

Open a second terminal in VS Code.

Navigate to the frontend directory:

```powershell
cd frontend
```

Install frontend dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

The frontend will run at:

http://localhost:5173

Open this address in your browser to access MediKiosk.

## 5. Running the Complete Application

To run MediKiosk successfully, both servers must remain active.

| Component | Command | Local Address |
|---|---|---|
| Backend | `python -m uvicorn backend.app.main:app --reload` | http://127.0.0.1:8000 |
| Frontend | `npm run dev` | http://localhost:5173 |

**Note:** Run the backend from the project root and the frontend from the `frontend` directory.

## 6. Application Features

Once the application is running, users can explore:

- Hospital Portal and Dashboard
- Patient Kiosk
- AI-powered multilingual voice assistant
- Voice-based patient information collection
- Medical document scanning and text extraction
- AI-generated patient summaries
- Patient review and consent workflow
- AYUSH History Mode
- Dashavidha Pariksha information collection
- Ahara-Vihara assessment information collection
- Doctor review interface

## 7. Troubleshooting

### Python is not recognized

Reinstall Python and enable "Add Python to PATH", or use the Python launcher:

```powershell
py --version
```

### npm is not recognized

Reinstall Node.js and restart VS Code.

If PowerShell blocks the `npm` command, try:

```powershell
npm.cmd install
npm.cmd run dev
```

### Backend dependency errors

Make sure you are using the project's virtual environment and install the required packages again.

### Frontend dependency errors

Navigate to the frontend directory and run:

```powershell
npm install
```

### API connection errors

Verify that:
- The backend server is running.
- The frontend is running.
- The `.env` file contains valid credentials.
- The Supabase project and required database table are configured.

## 8. Important Notes

- MediKiosk currently runs locally in development mode.
- Internet connectivity is required for external AI and cloud database services.
- Valid Sarvam AI and Supabase credentials are required for the corresponding features.
- Patient information should be handled with appropriate consent and authorization.
- AI-generated summaries are intended for review by patients and healthcare professionals, not as independent medical diagnoses.

---

**Developed as a Hackathon Project**

**Project Name:** MediKiosk  
**Technology Stack:** React, Vite, Tailwind CSS, Python, FastAPI, Sarvam AI and Supabase.