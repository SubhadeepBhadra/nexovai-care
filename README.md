# NexovAI Care: Voice AI Doctor Appointment Assistant

Built for the **NexovAI SDE Intern Round 1 Assignment**.

NexovAI Care is a full-stack doctor appointment booking system where patients can schedule, check, or cancel appointments by speaking naturally to an AI voice assistant in their browser. Every action updates a local SQLite database in real time, preventing double bookings and reflecting immediately on a clean clinical dashboard.

---

## What the System Does

1. **Spoken Phone Identity Verification:** Per the assignment rules, the agent never assumes caller identity from cookies, logins, or browser sessions. Callers state their phone number verbally, and the assistant repeats it back to confirm before creating or cancelling an appointment.
2. **Doctor Availability Lookup:** Callers can ask for doctors by name, specialty, or date. The agent queries open slots in the database and returns a few realistic choices.
3. **Double-Booking Prevention:** Booking is transactional. If a slot is booked, it cannot be booked again.
4. **Cancellation & Slot Restoration:** Callers can look up their bookings by phone number and cancel them. The freed-up slot is returned immediately to the clinic calendar.
5. **Clinical Management Dashboard:** A web dashboard (React + TypeScript) showing active doctors across 8 medical specialties, open slots, confirmed appointments, and recent bookings.
6. **Built-in Fallback Simulator:** If you do not have Gemini or ElevenLabs API keys, the system automatically runs an interactive conversational simulator that executes the exact same SQLite database tools. Anyone cloning this repository can test the entire workflow end-to-end immediately without paying for API credits.

---

## Technology Stack

- **Voice Pipeline:** Pipecat (Python) via WebSockets
- **Speech-to-Text (STT):** ElevenLabs (`scribe_v1`)
- **Language Model (LLM):** Google Gemini (`gemini-2.5-flash`) with function calling
- **Text-to-Speech (TTS):** ElevenLabs (`21m00Tcm4TlvDq8ikWAM` Rachel)
- **Backend:** FastAPI, Uvicorn, SQLAlchemy 2.0 (async), SQLite (`aiosqlite`)
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Lucide icons
- **Testing:** Pytest, pytest-asyncio, HTTPX

---

## How to Run Locally (Windows Command Prompt)

Follow these steps using the standard Windows Command Prompt (`cmd.exe`).

### Prerequisites
- **Python 3.11** or **3.12** installed and added to PATH (`python --version`)
- **Node.js 18+** installed (`node --version`)
- **Git** installed (`git --version`)

---

### Step 1: Clone the Repository
Open Command Prompt and run:
```cmd
git clone https://github.com/SubhadeepBhadra/nexovai-care.git
cd nexovai-care
```

---

### Step 2: Set Up and Start the Backend
From the project root:
```cmd
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

*(Optional)* If you have Google Gemini and ElevenLabs API keys, create a `.env` file:
```cmd
copy .env.example .env
```
Open `.env` in Notepad and paste your keys:
```env
GEMINI_API_KEY=your_actual_key_here
ELEVENLABS_API_KEY=your_actual_key_here
```
> If you do not have keys, leave `.env` empty. The application will automatically use its built-in tool execution engine so you can still test the complete booking and cancellation workflow.

Now start the backend server:
```cmd
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

When you see:
```text
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000
```
The database has been initialized and seeded with 8 doctors across 8 specialties and over 200 consultation slots.

> **Note:** The backend already serves the compiled frontend. You can open **http://127.0.0.1:8000** in your browser right now to use the application!

---

### Step 3: (Optional) Run Frontend with Hot Reload
If you want to edit the frontend code with instant Vite hot reloading, open a **second** Command Prompt window:
```cmd
cd nexovai-care\frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser. Any API calls will automatically proxy to the backend at port 8000.

---

## How to Test the Voice Assistant

1. Open **http://127.0.0.1:8000** (or http://localhost:5173).
2. Click the **"Book with AI Assistant"** button in the top navigation bar.
3. Click **"Start Call"**.
4. **Check Availability:**
   - Speak into your microphone or type:
     > *"I need to see a dermatologist on Friday."*
   - The assistant queries the database and gives you 2 to 3 available time slots.
5. **Select a Slot & Provide Phone:**
   - Reply:
     > *"10:00 AM works. My phone number is 555-876-5432."*
6. **Confirm Phone Verification:**
   - The assistant reads the phone number back to you:
     > *"Just to confirm, is that 555-876-5432?"*
   - Reply:
     > *"Yes, that's correct."*
7. **Confirmation:**
   - The assistant books the slot, returns a unique booking reference (e.g. `APT-2026-XXXX`), and locks the slot.
   - The dashboard and appointments table update immediately.
8. **Cancellation:**
   - In the same call or a new one, say:
     > *"I want to cancel my appointment for 555-876-5432."*
   - The assistant locates your appointment, confirms cancellation with you, updates the record, and restores the slot to the available pool.

---

## Running the Automated Test Suite

We wrote 9 automated tests covering the health endpoint, doctor queries, slot availability, double-booking prevention, phone-based cancellations, and WebSocket voice flows.

In Command Prompt:
```cmd
cd nexovai-care\backend
venv\Scripts\activate
pytest -v
```

All 9 tests pass:
```text
tests/test_api.py::test_health_check PASSED
tests/test_api.py::test_get_doctors PASSED
tests/test_api.py::test_get_doctor_detail_and_invalid PASSED
tests/test_api.py::test_specialties PASSED
tests/test_api.py::test_check_availability PASSED
tests/test_api.py::test_appointment_booking_and_double_booking_prevention PASSED
tests/test_api.py::test_appointment_cancellation_flow PASSED
tests/test_api.py::test_voice_status PASSED
tests/test_ws.py::test_websocket_voice_flow PASSED
======================== 9 passed in 3.12s =========================
```

---

## Project Structure

```text
nexovai-care/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI server & static file mount
│   │   ├── config.py            # Pydantic settings & environment parser
│   │   ├── database.py          # Async SQLAlchemy engine & session maker
│   │   ├── seed.py              # Seeds 8 doctors, specialties, and 200+ slots
│   │   ├── models/              # SQLAlchemy models (Doctor, Slot, Appointment)
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── services/            # Database queries (DoctorService, AppointmentService)
│   │   ├── tools/               # LLM function tools (check_availability, book, cancel)
│   │   ├── routes/              # API routers (/doctors, /appointments, /voice)
│   │   └── voice/               # Pipecat voice pipeline, prompts, and simulator
│   ├── static/                  # Production-compiled frontend assets
│   ├── tests/                   # Pytest suite (API & WebSocket tests)
│   ├── requirements.txt         # Python dependencies
│   └── .env.example             # Backend environment template
├── frontend/
│   ├── src/
│   │   ├── components/          # Navbar, Sidebar, DoctorCard, Modals
│   │   ├── pages/               # Overview (Dashboard), Doctors, Appointments
│   │   ├── hooks/               # useVoiceAssistant WebSocket connection hook
│   │   ├── services/            # REST API client
│   │   ├── types/               # TypeScript data interfaces
│   │   ├── App.tsx              # Root React component
│   │   └── main.tsx             # React entrypoint
│   ├── package.json             # Frontend dependencies
│   ├── vite.config.ts           # Vite bundler & backend proxy config
│   └── tailwind.config.js       # Styling theme configuration
├── .gitignore                   # Ignores venv, node_modules, and local database
└── README.md                    # Project documentation
```

---

## API Documentation

When the backend is running, FastAPI provides interactive API docs at:
- Swagger UI: **http://127.0.0.1:8000/docs**
- ReDoc: **http://127.0.0.1:8000/redoc**
- Health Check: **http://127.0.0.1:8000/health**
