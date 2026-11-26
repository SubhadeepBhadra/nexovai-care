import uuid
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from sqlalchemy import select, or_, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.appointment import Appointment
from app.models.slot import AppointmentSlot
from app.models.doctor import Doctor
from app.schemas.appointment import AppointmentCreateRequest

class AppointmentService:
    @staticmethod
    def generate_appointment_id() -> str:
        short_suffix = uuid.uuid4().hex[:6].upper()
        return f"APT-2026-{short_suffix}"

    @staticmethod
    async def get_all_appointments(
        session: AsyncSession,
        status: Optional[str] = None,
        phone_number: Optional[str] = None,
        search: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        query = (
            select(Appointment, Doctor)
            .join(Doctor, Appointment.doctor_id == Doctor.id)
            .order_by(Appointment.created_at.desc())
        )
        
        if status and status.lower() != "all":
            query = query.where(func.lower(Appointment.status) == status.lower().strip())
            
        if phone_number and phone_number.strip():
            clean_phone = phone_number.strip().replace(" ", "").replace("-", "")
            query = query.where(func.replace(func.replace(Appointment.phone_number, "-", ""), " ", "").like(f"%{clean_phone}%"))
            
        if search and search.strip():
            term = f"%{search.strip().lower()}%"
            query = query.where(
                or_(
                    func.lower(Appointment.id).like(term),
                    func.lower(Appointment.patient_name).like(term),
                    func.lower(Appointment.phone_number).like(term),
                    func.lower(Doctor.name).like(term),
                    func.lower(Doctor.specialty).like(term)
                )
            )
            
        result = await session.execute(query)
        appointments_list = []
        for apt, doc in result.all():
            appointments_list.append({
                "id": apt.id,
                "patient_name": apt.patient_name or "Anonymous Caller",
                "phone_number": apt.phone_number,
                "doctor_id": apt.doctor_id,
                "doctor_name": doc.name,
                "doctor_specialty": doc.specialty,
                "slot_id": apt.slot_id,
                "appointment_date": apt.appointment_date,
                "appointment_time": apt.appointment_time,
                "status": apt.status,
                "reason": apt.reason,
                "created_at": apt.created_at,
                "cancelled_at": apt.cancelled_at
            })
        return appointments_list

    @staticmethod
    async def get_appointment_by_id(session: AsyncSession, appointment_id: str) -> Optional[Dict[str, Any]]:
        query = (
            select(Appointment, Doctor)
            .join(Doctor, Appointment.doctor_id == Doctor.id)
            .where(Appointment.id == appointment_id)
        )
        result = await session.execute(query)
        row = result.first()
        if not row:
            return None
        apt, doc = row
        return {
            "id": apt.id,
            "patient_name": apt.patient_name or "Anonymous Caller",
            "phone_number": apt.phone_number,
            "doctor_id": apt.doctor_id,
            "doctor_name": doc.name,
            "doctor_specialty": doc.specialty,
            "slot_id": apt.slot_id,
            "appointment_date": apt.appointment_date,
            "appointment_time": apt.appointment_time,
            "status": apt.status,
            "reason": apt.reason,
            "created_at": apt.created_at,
            "cancelled_at": apt.cancelled_at
        }

    @staticmethod
    async def get_appointments_by_phone(session: AsyncSession, phone_number: str) -> List[Dict[str, Any]]:
        """Retrieve active or past appointments for a caller phone number."""
        clean_phone = phone_number.strip().replace(" ", "").replace("-", "")
        query = (
            select(Appointment, Doctor)
            .join(Doctor, Appointment.doctor_id == Doctor.id)
            .where(func.replace(func.replace(Appointment.phone_number, "-", ""), " ", "") == clean_phone)
            .order_by(Appointment.appointment_date.desc(), Appointment.appointment_time.desc())
        )
        result = await session.execute(query)
        return [
            {
                "id": apt.id,
                "patient_name": apt.patient_name,
                "phone_number": apt.phone_number,
                "doctor_id": apt.doctor_id,
                "doctor_name": doc.name,
                "doctor_specialty": doc.specialty,
                "appointment_date": apt.appointment_date,
                "appointment_time": apt.appointment_time,
                "status": apt.status
            }
            for apt, doc in result.all()
        ]

    @staticmethod
    async def book_appointment(
        session: AsyncSession,
        req: AppointmentCreateRequest
    ) -> Dict[str, Any]:
        """Book an appointment ensuring no double booking and slot status updates."""
        # Validate doctor exists
        doctor = await session.get(Doctor, req.doctor_id)
        if not doctor:
            raise ValueError(f"Doctor with ID '{req.doctor_id}' does not exist.")

        # Check if an exact matching slot exists
        slot_query = (
            select(AppointmentSlot)
            .where(
                AppointmentSlot.doctor_id == req.doctor_id,
                AppointmentSlot.date == req.appointment_date,
                AppointmentSlot.time == req.appointment_time
            )
        )
        slot_result = await session.execute(slot_query)
        slot = slot_result.scalar_one_or_none()

        if slot:
            if slot.status != "available":
                raise ValueError(f"Slot on {req.appointment_date} at {req.appointment_time} is already booked.")
            slot.status = "booked"
            slot_id = slot.id
        else:
            # Check if doctor already has an active booking at this date/time
            existing_apt_query = (
                select(Appointment)
                .where(
                    Appointment.doctor_id == req.doctor_id,
                    Appointment.appointment_date == req.appointment_date,
                    Appointment.appointment_time == req.appointment_time,
                    Appointment.status == "Booked"
                )
            )
            existing = await session.execute(existing_apt_query)
            if existing.scalar_one_or_none():
                raise ValueError(f"Dr. {doctor.name} already has a confirmed appointment at {req.appointment_time} on {req.appointment_date}.")
            slot_id = None

        # Create appointment record
        appointment_id = AppointmentService.generate_appointment_id()
        appointment = Appointment(
            id=appointment_id,
            patient_name=req.patient_name or "Anonymous Caller",
            phone_number=req.phone_number.strip(),
            doctor_id=req.doctor_id,
            slot_id=slot_id,
            appointment_date=req.appointment_date,
            appointment_time=req.appointment_time,
            status="Booked",
            reason=req.reason or "Voice assistant booking"
        )
        session.add(appointment)
        await session.commit()

        return {
            "success": True,
            "appointment_id": appointment.id,
            "doctor_id": doctor.id,
            "doctor_name": doctor.name,
            "specialty": doctor.specialty,
            "date": appointment.appointment_date,
            "time": appointment.appointment_time,
            "patient_name": appointment.patient_name,
            "phone_number": appointment.phone_number,
            "status": appointment.status,
            "message": f"Appointment successfully confirmed with {doctor.name} on {appointment.appointment_date} at {appointment.appointment_time}."
        }

    @staticmethod
    async def cancel_appointment(
        session: AsyncSession,
        appointment_id: str,
        phone_number: str,
        reason: Optional[str] = None
    ) -> Dict[str, Any]:
        """Cancel an appointment and restore slot availability."""
        query = (
            select(Appointment, Doctor)
            .join(Doctor, Appointment.doctor_id == Doctor.id)
            .where(Appointment.id == appointment_id)
        )
        result = await session.execute(query)
        row = result.first()
        if not row:
            raise ValueError(f"Appointment with ID '{appointment_id}' not found.")
            
        apt, doc = row
        
        # Verify phone number match (ignoring dashes and spaces)
        clean_stored_phone = apt.phone_number.replace("-", "").replace(" ", "").replace("+", "")
        clean_input_phone = phone_number.replace("-", "").replace(" ", "").replace("+", "")
        if clean_stored_phone and clean_input_phone and (clean_input_phone not in clean_stored_phone and clean_stored_phone not in clean_input_phone):
            raise ValueError(f"Phone number '{phone_number}' does not match the record for appointment {appointment_id}.")

        if apt.status == "Cancelled":
            raise ValueError(f"Appointment '{appointment_id}' is already cancelled.")

        # Update appointment status
        apt.status = "Cancelled"
        apt.cancelled_at = datetime.now(timezone.utc)
        if reason:
            apt.reason = f"{apt.reason or ''} | Cancellation note: {reason}".strip()

        # Restore slot if attached
        if apt.slot_id:
            slot = await session.get(AppointmentSlot, apt.slot_id)
            if slot:
                slot.status = "available"

        await session.commit()
        return {
            "success": True,
            "appointment_id": apt.id,
            "doctor_name": doc.name,
            "date": apt.appointment_date,
            "time": apt.appointment_time,
            "phone_number": apt.phone_number,
            "status": apt.status,
            "message": f"Appointment {apt.id} with {doc.name} on {apt.appointment_date} at {apt.appointment_time} has been cancelled."
        }
