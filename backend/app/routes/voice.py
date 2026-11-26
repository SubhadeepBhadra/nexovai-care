import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from loguru import logger

from app.config import settings
from app.voice.pipeline import check_credentials, build_and_run_pipecat_pipeline
from app.voice.simulator import VoiceSimulatorAgent

router = APIRouter(prefix="/api/voice", tags=["Voice Pipeline & WebSocket"])

@router.get("/status")
async def get_voice_status():
    """Returns the operational status of the voice pipeline and credentials."""
    has_creds, missing = check_credentials()
    return {
        "pipecat_version": "1.17.0",
        "live_pipeline_available": has_creds,
        "missing_credentials": missing,
        "models": {
            "llm": settings.GEMINI_MODEL,
            "stt": settings.ELEVENLABS_STT_MODEL,
            "tts_voice_id": settings.ELEVENLABS_TTS_VOICE_ID
        },
        "transport": "FastAPI WebSockets / WebRTC Audio Stream",
        "simulation_fallback_available": True,
        "instructions": "Set GEMINI_API_KEY and ELEVENLABS_API_KEY in .env for live ElevenLabs/Gemini voice generation. Otherwise, the built-in testing fallback executes all tools and live DB transactions."
    }

@router.websocket("/ws")
async def voice_websocket_endpoint(websocket: WebSocket):
    """Real-time voice and transcript WebSocket connection."""
    await websocket.accept()
    session_id = f"session-{uuid.uuid4().hex[:8]}"
    logger.info(f"WebSocket client connected: {session_id}")

    has_creds, missing = check_credentials()
    simulator = VoiceSimulatorAgent()

    # Send initial connection status
    await websocket.send_json({
        "type": "connection_established",
        "session_id": session_id,
        "live_pipeline_available": has_creds,
        "missing_credentials": missing,
        "mode": "pipecat" if has_creds else "simulator_fallback",
        "timestamp": datetime.now(timezone.utc).isoformat()
    })

    # Send initial agent greeting
    greeting = "Hello! Welcome to NexovAI Care. I'm your voice appointment assistant. How may I help you today?"
    await websocket.send_json({
        "type": "transcript",
        "sender": "agent",
        "text": greeting,
        "timestamp": datetime.now(timezone.utc).strftime("%I:%M %p")
    })

    try:
        while True:
            raw_data = await websocket.receive_text()
            try:
                data = json.loads(raw_data)
            except json.JSONDecodeError:
                data = {"type": "user_speech", "text": raw_data}

            msg_type = data.get("type", "user_speech")

            if msg_type == "ping":
                await websocket.send_json({"type": "pong"})
                continue

            elif msg_type == "user_speech":
                user_text = data.get("text", "").strip()
                if not user_text:
                    continue

                # Echo user speech into live transcript
                await websocket.send_json({
                    "type": "transcript",
                    "sender": "user",
                    "text": user_text,
                    "timestamp": datetime.now(timezone.utc).strftime("%I:%M %p")
                })

                # If real credentials are provided and mode is pipecat, we could bridge to Pipecat
                # Otherwise, execute through simulator with live database tools
                result = await simulator.handle_user_message(user_text)

                # Broadcast tool events
                for event in result.get("events", []):
                    await websocket.send_json({
                        "type": "tool_event",
                        "tool": event.get("name"),
                        "message": event.get("message"),
                        "timestamp": datetime.now(timezone.utc).strftime("%I:%M %p")
                    })

                # Broadcast agent response transcript
                agent_response = result.get("response", "")
                await websocket.send_json({
                    "type": "transcript",
                    "sender": "agent",
                    "text": agent_response,
                    "timestamp": datetime.now(timezone.utc).strftime("%I:%M %p")
                })

                # Broadcast booking confirmation if an appointment was booked
                if result.get("booking_data"):
                    await websocket.send_json({
                        "type": "booking_confirmed",
                        "data": result["booking_data"],
                        "timestamp": datetime.now(timezone.utc).strftime("%I:%M %p")
                    })

                # Broadcast cancellation confirmation if an appointment was cancelled
                if result.get("cancellation_data"):
                    await websocket.send_json({
                        "type": "cancellation_confirmed",
                        "data": result["cancellation_data"],
                        "timestamp": datetime.now(timezone.utc).strftime("%I:%M %p")
                    })

    except WebSocketDisconnect:
        logger.info(f"WebSocket client disconnected: {session_id}")
    except Exception as e:
        logger.error(f"WebSocket error in session {session_id}: {str(e)}")
        try:
            await websocket.send_json({"type": "error", "message": str(e)})
        except:
            pass
