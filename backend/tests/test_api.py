import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from datetime import datetime, timedelta, timezone

from app.main import app
from app.seed import seed_database
from app.database import AsyncSessionLocal
from app.services.appointment_service import AppointmentService

@pytest_asyncio.fixture(autouse=True)
async def setup_db():
    await seed_database(force_reseed=False)

@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "NexovAI" in data["service"]

@pytest.mark.asyncio
async def test_get_doctors():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/doctors")
        assert response.status_code == 200
        doctors = response.json()
        assert len(doctors) >= 8
        specialties = {d["specialty"] for d in doctors}
        assert "Cardiology" in specialties
        assert "Dermatology" in specialties

@pytest.mark.asyncio
async def test_get_doctor_detail_and_invalid():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Valid doctor
        response = await ac.get("/api/doctors/doc-sarah-jenkins")
        assert response.status_code == 200
        doc = response.json()
        assert doc["name"] == "Dr. Sarah Jenkins"
        assert len(doc["slots"]) > 0

        # Invalid doctor ID
        bad_response = await ac.get("/api/doctors/non-existent-doc")
        assert bad_response.status_code == 404

@pytest.mark.asyncio
async def test_specialties():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/specialties")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 8

@pytest.mark.asyncio
async def test_check_availability():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/availability?specialty=Cardiology")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["total_available"] > 0
        assert data["slots"][0]["specialty"] == "Cardiology"

@pytest.mark.asyncio
async def test_appointment_booking_and_double_booking_prevention():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # 1. Fetch available slot
        avail_resp = await ac.get("/api/availability?specialty=Dermatology")
        assert avail_resp.status_code == 200
        slots = avail_resp.json()["slots"]
        assert len(slots) > 0
        target_slot = slots[0]

        # 2. Book appointment
        booking_payload = {
            "doctor_id": target_slot["doctor_id"],
            "appointment_date": target_slot["date"],
            "appointment_time": target_slot["time"],
            "phone_number": "+1-555-999-8877",
            "patient_name": "Test Patient",
            "reason": "Test Dermatology Checkup"
        }
        book_resp = await ac.post("/api/appointments", json=booking_payload)
        assert book_resp.status_code == 200
        result = book_resp.json()
        assert result["success"] is True
        apt_id = result["appointment_id"]
        assert apt_id.startswith("APT-2026-")

        # 3. Attempt double booking on the same slot -> Must fail
        double_resp = await ac.post("/api/appointments", json=booking_payload)
        assert double_resp.status_code == 400
        assert "already booked" in double_resp.json()["detail"].lower() or "confirmed appointment" in double_resp.json()["detail"].lower()

@pytest.mark.asyncio
async def test_appointment_cancellation_flow():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Book slot for cancellation test
        avail_resp = await ac.get("/api/availability?specialty=Pediatrics")
        slot = avail_resp.json()["slots"][0]
        phone = "+1-555-444-3322"

        book_resp = await ac.post("/api/appointments", json={
            "doctor_id": slot["doctor_id"],
            "appointment_date": slot["date"],
            "appointment_time": slot["time"],
            "phone_number": phone,
            "patient_name": "Baby Leo",
            "reason": "6-month checkup"
        })
        assert book_resp.status_code == 200
        apt_id = book_resp.json()["appointment_id"]

        # Cancel with mismatched phone -> Must fail
        bad_cancel = await ac.post(f"/api/appointments/{apt_id}/cancel", json={
            "phone_number": "+1-555-000-0000",
            "reason": "Wrong caller"
        })
        assert bad_cancel.status_code == 400

        # Cancel with matching phone -> Must succeed
        cancel_resp = await ac.post(f"/api/appointments/{apt_id}/cancel", json={
            "phone_number": phone,
            "reason": "Schedule conflict"
        })
        assert cancel_resp.status_code == 200
        cancel_data = cancel_resp.json()
        assert cancel_data["success"] is True
        assert cancel_data["status"] == "Cancelled"

        # Verify appointment status is updated
        get_apt = await ac.get(f"/api/appointments/{apt_id}")
        assert get_apt.status_code == 200
        assert get_apt.json()["status"] == "Cancelled"

@pytest.mark.asyncio
async def test_voice_status():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/voice/status")
        assert response.status_code == 200
        data = response.json()
        assert "pipecat_version" in data
        assert "simulation_fallback_available" in data
        assert data["simulation_fallback_available"] is True
