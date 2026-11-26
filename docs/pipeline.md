# NexovAI Care: Voice Pipeline Description

## Concise Assignment Submission Summary

NexovAI Care operates an asynchronous, real-time voice pipeline engineered on **Pipecat (Python 1.17)**, **ElevenLabs**, and **Google Gemini**:

1. **Audio Ingestion & Web Transport:**
   Microphone audio from the caller's browser is streamed via WebSockets / WebRTC to the FastAPI backend transport layer.

2. **Speech-to-Text (STT):**
   Audio frames are processed by ElevenLabs STT (`scribe_v1`) to transcribe human speech with high acoustic accuracy across noisy environments and varying accents.

3. **Conversational LLM & Function Calling (Gemini):**
   The generated transcript flows to the Google Gemini LLM (`gemini-2.5-flash`), configured with medical concierge instructions and strict caller verification rules. Gemini evaluates user intent and calls registered tools:
   - `check_doctor_availability`: Queries SQLite database for open slots matching physician, specialty, and date.
   - `book_appointment`: Verifies slot state, locks the slot, creates the appointment, and returns a unique reference ID.
   - `get_caller_appointments`: Retrieves existing active bookings associated with the caller's verified phone number.
   - `cancel_appointment`: Cancels the appointment, marks it as cancelled, and restores the slot to open availability.

4. **Phone Verification Protocol:**
   The pipeline enforces strict phone verification: caller phone numbers spoken during conversation are read back chunk-by-chunk for verbal confirmation before booking or cancellation tools can be triggered.

5. **Text-to-Speech (TTS):**
   Agent responses are synthesized into low-latency neural audio via ElevenLabs TTS and streamed back to the caller's browser for playback.

6. **Real-Time Clinical Dashboard Synchronization:**
   Every tool execution emits structured events through the WebSocket stream (`booking_confirmed`, `cancellation_confirmed`), instantly updating the frontend dashboard metrics, schedules, and active appointment registries without requiring page reloads.
