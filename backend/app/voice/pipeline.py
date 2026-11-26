import asyncio
from typing import Optional, List, Tuple
from starlette.websockets import WebSocket
import aiohttp
from loguru import logger

from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.runner import PipelineRunner
from pipecat.pipeline.task import PipelineTask, PipelineParams
from pipecat.transports.websocket.fastapi import FastAPIWebsocketTransport, FastAPIWebsocketParams
from pipecat.services.elevenlabs.stt import ElevenLabsSTTService
from pipecat.services.elevenlabs.tts import ElevenLabsTTSService
from pipecat.services.google.llm import GoogleLLMService

from app.config import settings
from app.voice.prompts import SYSTEM_PROMPT
from app.tools.appointment_tools import (
    execute_check_doctor_availability,
    execute_book_appointment,
    execute_get_caller_appointments,
    execute_cancel_appointment,
    VOICE_TOOLS_DEFINITIONS
)

def check_credentials() -> Tuple[bool, List[str]]:
    missing = []
    if not settings.GEMINI_API_KEY or "your_" in settings.GEMINI_API_KEY or len(settings.GEMINI_API_KEY.strip()) == 0:
        missing.append("GEMINI_API_KEY")
    if not settings.ELEVENLABS_API_KEY or "your_" in settings.ELEVENLABS_API_KEY or len(settings.ELEVENLABS_API_KEY.strip()) == 0:
        missing.append("ELEVENLABS_API_KEY")
    return (len(missing) == 0, missing)

async def build_and_run_pipecat_pipeline(websocket: WebSocket, session_id: str):
    """Initializes and runs the live Pipecat voice pipeline with ElevenLabs and Gemini."""
    has_creds, missing = check_credentials()
    if not has_creds:
        raise ValueError(f"Missing required API credentials for live voice pipeline: {', '.join(missing)}")

    transport_params = FastAPIWebsocketParams(
        audio_in_enabled=True,
        audio_out_enabled=True,
        add_wav_header=True
    )
    transport = FastAPIWebsocketTransport(
        websocket=websocket,
        params=transport_params
    )

    async with aiohttp.ClientSession() as aiohttp_session:
        # 1. Speech-to-Text: ElevenLabs STT
        stt = ElevenLabsSTTService(
            api_key=settings.ELEVENLABS_API_KEY,
            aiohttp_session=aiohttp_session,
            model=settings.ELEVENLABS_STT_MODEL
        )

        # 2. LLM: Google Gemini
        llm = GoogleLLMService(
            api_key=settings.GEMINI_API_KEY,
            model=settings.GEMINI_MODEL,
            system_instruction=SYSTEM_PROMPT,
            tools=VOICE_TOOLS_DEFINITIONS
        )

        # Register Tool Callbacks
        async def on_check_availability(params):
            args = params.get("arguments", {})
            return await execute_check_doctor_availability(
                doctor_name=args.get("doctor_name"),
                doctor_id=args.get("doctor_id"),
                specialty=args.get("specialty"),
                date=args.get("date")
            )

        async def on_book_appointment(params):
            args = params.get("arguments", {})
            return await execute_book_appointment(
                doctor_id=args.get("doctor_id"),
                selected_date=args.get("selected_date"),
                selected_time=args.get("selected_time"),
                caller_phone_number=args.get("caller_phone_number"),
                patient_name=args.get("patient_name", "Caller"),
                phone_confirmed_by_caller=args.get("phone_confirmed_by_caller", True)
            )

        async def on_get_caller_appointments(params):
            args = params.get("arguments", {})
            return await execute_get_caller_appointments(
                caller_phone_number=args.get("caller_phone_number")
            )

        async def on_cancel_appointment(params):
            args = params.get("arguments", {})
            return await execute_cancel_appointment(
                appointment_id=args.get("appointment_id"),
                caller_phone_number=args.get("caller_phone_number"),
                cancellation_confirmed_by_caller=args.get("cancellation_confirmed_by_caller", True)
            )

        llm.register_function("check_doctor_availability", on_check_availability)
        llm.register_function("book_appointment", on_book_appointment)
        llm.register_function("get_caller_appointments", on_get_caller_appointments)
        llm.register_function("cancel_appointment", on_cancel_appointment)

        # 3. Text-to-Speech: ElevenLabs TTS
        tts = ElevenLabsTTSService(
            api_key=settings.ELEVENLABS_API_KEY,
            voice_id=settings.ELEVENLABS_TTS_VOICE_ID
        )

        # 4. Pipeline assembly
        pipeline = Pipeline([
            transport.input(),
            stt,
            llm,
            tts,
            transport.output()
        ])

        task = PipelineTask(pipeline, PipelineParams(allow_interruptions=True))
        runner = PipelineRunner()
        logger.info(f"Starting Pipecat pipeline runner for session {session_id}")
        await runner.run(task)
