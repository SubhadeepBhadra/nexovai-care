# NexovAI Care: Architecture & Technical Design

## 1. System Overview

**NexovAI Care** is an enterprise-grade AI doctor appointment concierge that enables callers to converse naturally with an AI voice agent through their web browser. The system performs caller identification via spoken phone number, verifies medical doctor availability, books appointments with double-booking prevention, executes cancellations with slot restoration, and synchronizes clinical dashboards in real time.

```
┌─────────────────────────────────────────────────────────────────┐
│                    Browser Client (React + TS)                  │
│  ┌───────────────────────┐           ┌──────────────────────┐  │
│  │ Clinical Operations   │           │ Phone-Style Voice UI │  │
│  │ (Overview, Directory, │           │ (Waveform, Live Log, │  │
│  │  Appointments Table)  │           │  Dual Speech/Text)   │  │
│  └───────────▲───────────┘           └──────────▲───────────┘  │
└──────────────┼──────────────────────────────────┼───────────────┘
               │ REST API                         │ WebSocket / WebRTC
┌──────────────▼──────────────────────────────────▼───────────────┐
│                    FastAPI Backend Application                  │
│  ┌───────────────────────┐           ┌──────────────────────┐  │
│  │ REST Endpoints        │           │ Voice Bridge & WS    │  │
│  │ (/api/doctors, etc.)  │           │ (/api/voice/ws)      │  │
│  └───────────┬───────────┘           └──────────┬───────────┘  │
│              │                                  │               │
│              │                       ┌──────────▼───────────┐  │
│              │                       │ Pipecat Pipeline     │  │
│              │                       │ ElevenLabs STT       │  │
│              │                       │ Gemini LLM + Tools   │  │
│              │                       │ ElevenLabs TTS       │  │
│              │                       └──────────┬───────────┘  │
│  ┌───────────▼──────────────────────────────────▼───────────┐  │
│  │           Business Logic & Function Calling Tools        │  │
│  │      (check_availability, book_appointment, cancel)      │  │
│  └──────────────────────────────┬───────────────────────────┘  │
│                                 │ SQLAlchemy (Async)            │
│  ┌──────────────────────────────▼───────────────────────────┐  │
│  │                SQLite Relational Database                │  │
│  │          (Doctors, AppointmentSlots, Appointments)       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Component Architecture

### 2.1 Backend Architecture
- **Framework:** FastAPI (Python 3.11) with async lifespan architecture.
- **ORM & Database:** SQLAlchemy 2.0 with `aiosqlite` driving an embedded SQLite database.
- **Session Management:** Async session maker with connection pooling and thread safety.
- **Data Integrity:** Database transactions enforce slot status updates from `available` to `booked` during reservations, preventing race conditions and double bookings.

### 2.2 Voice Pipeline Architecture
- **Framework:** Pipecat 1.17 (`pipecat-ai`).
- **Audio Ingestion / STT:** ElevenLabs Speech-to-Text (`ElevenLabsSTTService`) with `scribe_v1` model.
- **Conversational Intelligence:** Google Gemini (`GoogleLLMService`) with native function/tool calling.
- **Speech Synthesis / TTS:** ElevenLabs Text-to-Speech (`ElevenLabsTTSService`) utilizing standard neural voices.
- **Fallback Simulation Engine:** When external credentials (`GEMINI_API_KEY`, `ELEVENLABS_API_KEY`) are omitted, an intelligent conversational engine executes the exact same database tools, phone validation protocols, and transaction logic.

### 2.3 Frontend Architecture
- **Framework:** React 18 + TypeScript + Vite.
- **Design System:** Tailwind CSS with a medical palette (Navy `#070D1B`, Slate neutrals `#F8FAFC`, Medical Teal `#0D9488`).
- **Icons:** Lucide React icons.
- **Real-Time Client Hook:** `useVoiceAssistant` managing bidirectional WebSocket, Web Speech API speech-to-text, audio frequency animation, live call timer, and dashboard auto-refresh signals.
