# NexovAI Care: Voice-Based AI Doctor Appointment Concierge

> **NexovAI SDE Intern Round 1 Assignment Submission**  
> Production-grade voice pipeline with Pipecat, ElevenLabs, Google Gemini, SQLite, and a React + TypeScript clinical dashboard.

---

## 1. Project Overview

**NexovAI Care** is an AI-powered voice assistant and clinical management platform designed for modern healthcare practices. Patients can speak naturally through their browser to inquire about doctor availability across 8 specialties, book verified appointments with double-booking prevention, and cancel reservations. The clinical operations dashboard visualizes real-time database updates, physician directories, available consultation slots, and active appointments.

---

## 2. Key Features

- **Conversational Voice Pipeline:** Pipecat 1.17 audio streaming with ElevenLabs STT, Google Gemini LLM, and ElevenLabs TTS.
- **Identity & Phone Verification:** Callers state their phone number verbally; the assistant reads it back chunk-by-chunk for verbal confirmation before finalizing reservations or cancellations.
- **Doctor Availability Queries:** Real-time database queries by doctor name, specialty, or date with natural conversational recommendations.
- **Double-Booking Protection:** Strict transactional database locks prevent duplicate bookings on the same slot.
- **Cancellation & Slot Restoration:** Callers can retrieve and cancel existing appointments; cancelled slots are immediately returned to open availability.
- **Live Clinical Dashboard:** Metrics, doctor schedules, and appointment registries update instantly via WebSocket event streaming.
- **Interactive Phone-Style Calling Interface:** Real-time audio waveform visualizer, call duration timer, live conversation transcript, tool activity badges, and booking/cancellation confirmation cards.
- **Testing Fallback Mode:** Operates with full live tool calling and SQLite database updates out-of-the-box even if external third-party API keys are not yet configured.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Voice Pipeline** | Pipecat 1.17 (Python), WebSockets / WebRTC audio streaming |
| **Speech-to-Text (STT)** | ElevenLabs STT (`scribe_v1`) |
| **Language Model (LLM)** | Google Gemini (`gemini-2.5-flash`) with Function Calling |
| **Text-to-Speech (TTS)** | ElevenLabs TTS (`21m00Tcm4TlvDq8ikWAM` Rachel) |
| **Backend API** | FastAPI, Uvicorn, Pydantic v2, Loguru |
| **Database & ORM** | SQLite, SQLAlchemy 2.0 (Async), aiosqlite |
| **Frontend UI** | React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons |
| **Testing** | Pytest, Pytest-Asyncio, HTTPX, Starlette TestClient |

---

## 4. Project Directory Structure

```
nexovai-care/
├── .env.example              # Environment variables template
├── .env                      # Local environment configuration
├── .gitignore                # Git ignore rules
├── README.md                 # Project documentation
├── docs/
│   ├── architecture.md       # Technical architecture document
│   └── pipeline.md           # Concise voice pipeline submission summary
├── backend/
│   ├── requirements.txt      # Python dependencies
│   ├── nexovai_care.db       # SQLite local database
│   ├── app/
│   │   ├── main.py           # FastAPI entrypoint & static mount
│   │   ├── config.py         # Settings & environment parser
│   │   ├── database.py       # Async SQLAlchemy session & engine
│   │   ├── seed.py           # Database seeder (8 doctors, 200+ slots)
│   │   ├── models/           # SQLAlchemy DB models (Doctor, Slot, Appointment)
│   │   ├── schemas/          # Pydantic schemas for validation
│   │   ├── services/         # DoctorService, AppointmentService
│   │   ├── tools/            # Voice LLM function tools (check, book, cancel)
│   │   ├── routes/           # REST endpoints (/doctors, /appointments, /voice)
│   │   └── voice/            # Pipecat pipeline, prompts, and simulator
│   └── tests/
│       ├── test_api.py       # REST API & DB verification tests
│       └── test_ws.py        # WebSocket voice conversation tests
└── frontend/
    ├── package.json          # Node dependencies
    ├── vite.config.ts        # Vite configuration & API proxy
    ├── tailwind.config.js    # Tailwind clinical color system
    ├── index.html            # Main HTML entrypoint
    ├── dist/                 # Production compiled bundle
    └── src/
        ├── types/            # TypeScript interfaces
        ├── services/         # REST API client
        ├── hooks/            # useVoiceAssistant WebSocket hook
        ├── components/       # UI components (Sidebar, Navbar, Cards, Modals)
        ├── pages/            # Overview, Doctors, Appointments
        ├── App.tsx           # Main application shell
        └── main.tsx          # React DOM entrypoint
```

---

## 5. Quick Start Instructions

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** & npm

### Step 1: Clone or Navigate to Project
```bash
cd C:\Users\Subho\.gemini\antigravity\scratch\nexovai-care
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
*(Optional: Insert your `GEMINI_API_KEY` and `ELEVENLABS_API_KEY`. If left empty, the application automatically activates the testing fallback engine with full database tool execution).*

### Step 3: Run the Backend
Using the prepared Python virtual environment:
```bash
# Activate virtual environment
.venv\Scripts\activate

# Or run directly with python:
.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
The backend initializes the SQLite database, seeds 8 doctors and over 200 slots, and serves:
- **API Documentation (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Health Check:** [http://localhost:8000/health](http://localhost:8000/health)
- **Full Application (Single Port):** [http://localhost:8000/](http://localhost:8000/)

### Step 4: Run the Frontend (Vite Dev Server)
In a separate terminal:
```bash
cd frontend
npm run dev
```
Open your browser at: **[http://localhost:5173/](http://localhost:5173/)**

---

## 6. How to Use the Voice Assistant

1. Click the **"Try Voice Assistant"** or **"Launch Voice Assistant"** button on the dashboard.
2. In the calling overlay, click **"Start Voice Call"**.
3. **Check Availability:** Speak or type:
   > *"I need an appointment with a cardiologist"* or *"Is Dr. Sarah Jenkins available?"*
4. **Choose a Slot:** The agent will present 2-3 open times. Reply:
   > *"10:00 AM works. My phone number is 555-234-5678"*
5. **Confirm Phone:** The agent will read back your phone number. Reply:
   > *"Yes, that is correct."*
6. **Confirmation:** The agent finalizes the booking, reads out your Reference ID, and the appointment appears immediately on your dashboard.
7. **Cancellation:** To cancel, say:
   > *"I want to cancel my appointment for 555-234-5678."*
   The agent will locate the reservation, ask for verbal confirmation, cancel it, and restore the slot to open availability.

---

## 7. Running Tests

The test suite includes 9 automated tests covering REST endpoints, double-booking prevention, phone verification, and WebSocket voice turn-taking:

```bash
cd backend
.venv\Scripts\python.exe -m pytest -v
```

All 9 tests pass:
- `test_health_check`
- `test_get_doctors`
- `test_get_doctor_detail_and_invalid`
- `test_specialties`
- `test_check_availability`
- `test_appointment_booking_and_double_booking_prevention`
- `test_appointment_cancellation_flow`
- `test_voice_status`
- `test_websocket_voice_flow`

---

## 8. Recording the 3-Minute Demo

1. **Overview (0:00 - 0:45):** Open `http://localhost:5173`. Show the overview dashboard, live statistics (doctors, slots, bookings), and doctor directory.
2. **Booking Flow (0:45 - 2:00):** Click "Try Voice Assistant". Inquire about a specialist (e.g., Cardiology or Dermatology). Hear the agent offer available slots. Select a slot and state your phone number. Confirm the read-back. Notice the instant Booking Confirmation Card and the dashboard counter updating.
3. **Cancellation Flow (2:00 - 2:45):** State that you want to cancel the booking. Provide the phone number. Confirm cancellation. Notice the slot restoration and status change on the Appointments page.
4. **Conclusion (2:45 - 3:00):** Show the FastAPI Swagger documentation at `/docs` and mention Pipecat, Gemini function calling, and ElevenLabs integration.
