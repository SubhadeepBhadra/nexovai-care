import json
import pytest
from starlette.testclient import TestClient
from app.main import app

def test_websocket_voice_flow():
    client = TestClient(app)
    with client.websocket_connect("/api/voice/ws") as ws:
        # 1. Connection established
        init_data = ws.receive_json()
        assert init_data["type"] == "connection_established"
        assert "session_id" in init_data

        # 2. Greeting from agent
        greeting = ws.receive_json()
        assert greeting["type"] == "transcript"
        assert greeting["sender"] == "agent"
        assert "Welcome to NexovAI Care" in greeting["text"]

        # 3. User says: I want to see a cardiologist
        ws.send_json({"type": "user_speech", "text": "I want to see a cardiologist"})
        
        # User transcript echo
        echo1 = ws.receive_json()
        assert echo1["type"] == "transcript"
        assert echo1["sender"] == "user"

        # Tool event
        tool1 = ws.receive_json()
        assert tool1["type"] == "tool_event"
        assert tool1["tool"] == "check_doctor_availability"

        # Agent reply offering slots
        reply1 = ws.receive_json()
        assert reply1["type"] == "transcript"
        assert reply1["sender"] == "agent"
        assert "available appointments" in reply1["text"].lower()

        # 4. User provides slot and phone
        ws.send_json({"type": "user_speech", "text": "10:00 AM works. My phone number is 555-888-9999"})
        echo2 = ws.receive_json()
        assert echo2["type"] == "transcript"

        # Agent reads back phone for confirmation
        phone_confirm = ws.receive_json()
        assert phone_confirm["type"] == "transcript"
        assert "is that phone number" in phone_confirm["text"].lower() or "is your phone number" in phone_confirm["text"].lower()

        # 5. User confirms phone number
        ws.send_json({"type": "user_speech", "text": "Yes, that is correct."})
        echo3 = ws.receive_json()
        assert echo3["type"] == "transcript"

        # Tool execution event: book_appointment
        book_tool = ws.receive_json()
        assert book_tool["type"] == "tool_event"
        assert book_tool["tool"] == "book_appointment"

        # Agent response
        book_reply = ws.receive_json()
        assert book_reply["type"] == "transcript"
        assert "appointment is confirmed" in book_reply["text"].lower() or "reference id" in book_reply["text"].lower()

        # Real-time booking confirmed payload
        book_data = ws.receive_json()
        assert book_data["type"] == "booking_confirmed"
        assert "appointment_id" in book_data["data"]
