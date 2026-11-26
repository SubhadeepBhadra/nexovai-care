import json
from typing import Dict, Any, Optional
from app.database import AsyncSessionLocal
from app.services.doctor_service import DoctorService
from app.services.appointment_service import AppointmentService
from app.schemas.appointment import AppointmentCreateRequest

async def execute_check_doctor_availability(
    doctor_name: Optional[str] = None,
    doctor_id: Optional[str] = None,
    specialty: Optional[str] = None,
    date: Optional[str] = None
) -> Dict[str, Any]:
    """Check doctor availability and return open slots."""
    async with AsyncSessionLocal() as session:
        slots = await DoctorService.check_availability(
            session=session,
            doctor_id=doctor_id,
            doctor_name=doctor_name,
            specialty=specialty,
            date=date
        )
        if not slots:
            return {
                "status": "not_found",
                "message": f"No available slots found for the requested criteria (Doctor: {doctor_name or doctor_id or 'Any'}, Specialty: {specialty or 'Any'}, Date: {date or 'Upcoming'}).",
                "available_slots": []
            }
        return {
            "status": "success",
            "count": len(slots),
            "available_slots": slots[:6],  # Return up to 6 convenient slots for natural voice reading
            "message": f"Found {len(slots)} available appointment slot(s)."
        }

async def execute_book_appointment(
    doctor_id: str,
    selected_date: str,
    selected_time: str,
    caller_phone_number: str,
    patient_name: Optional[str] = "Caller",
    phone_confirmed_by_caller: bool = True
) -> Dict[str, Any]:
    """Book an appointment with validated phone number confirmation."""
    if not phone_confirmed_by_caller:
        return {
            "status": "error",
            "message": "Appointment cannot be booked without explicit verbal confirmation of the caller's phone number."
        }
    
    if not caller_phone_number or len(caller_phone_number.strip().replace("-", "").replace(" ", "")) < 7:
        return {
            "status": "error",
            "message": "Invalid phone number provided. Please ask the caller for a valid phone number."
        }

    async with AsyncSessionLocal() as session:
        try:
            req = AppointmentCreateRequest(
                doctor_id=doctor_id,
                appointment_date=selected_date,
                appointment_time=selected_time,
                phone_number=caller_phone_number,
                patient_name=patient_name,
                reason="Voice Assistant Booking"
            )
            result = await AppointmentService.book_appointment(session, req)
            return {
                "status": "success",
                "booking_details": result
            }
        except ValueError as e:
            return {
                "status": "error",
                "message": str(e)
            }
        except Exception as e:
            return {
                "status": "error",
                "message": f"An unexpected error occurred while booking: {str(e)}"
            }

async def execute_get_caller_appointments(
    caller_phone_number: str
) -> Dict[str, Any]:
    """Retrieve appointments for a caller to review before cancellation."""
    async with AsyncSessionLocal() as session:
        apts = await AppointmentService.get_appointments_by_phone(session, caller_phone_number)
        active_apts = [a for a in apts if a["status"] == "Booked"]
        return {
            "status": "success",
            "caller_phone": caller_phone_number,
            "total_found": len(active_apts),
            "appointments": active_apts,
            "message": f"Found {len(active_apts)} active appointment(s) associated with {caller_phone_number}."
        }

async def execute_cancel_appointment(
    appointment_id: str,
    caller_phone_number: str,
    cancellation_confirmed_by_caller: bool = True
) -> Dict[str, Any]:
    """Cancel an appointment with verified caller phone number."""
    if not cancellation_confirmed_by_caller:
        return {
            "status": "error",
            "message": "Cancellation aborted. You must verbally confirm with the caller before cancelling their appointment."
        }
    
    async with AsyncSessionLocal() as session:
        try:
            result = await AppointmentService.cancel_appointment(
                session=session,
                appointment_id=appointment_id,
                phone_number=caller_phone_number,
                reason="Caller requested cancellation via voice assistant"
            )
            return {
                "status": "success",
                "cancellation_details": result
            }
        except ValueError as e:
            return {
                "status": "error",
                "message": str(e)
            }
        except Exception as e:
            return {
                "status": "error",
                "message": f"An unexpected error occurred while cancelling: {str(e)}"
            }

# Tool schemas definitions for Gemini Function Calling
VOICE_TOOLS_DEFINITIONS = [
    {
        "name": "check_doctor_availability",
        "description": "Check available doctor appointment slots by doctor name, doctor ID, specialty, or requested date.",
        "parameters": {
            "type": "object",
            "properties": {
                "doctor_name": {
                    "type": "string",
                    "description": "Optional name of the doctor (e.g. 'Dr. Sarah Jenkins' or 'Sarah')"
                },
                "doctor_id": {
                    "type": "string",
                    "description": "Optional specific doctor identifier"
                },
                "specialty": {
                    "type": "string",
                    "description": "Medical specialty (e.g., 'Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'General Medicine')"
                },
                "date": {
                    "type": "string",
                    "description": "Desired appointment date in YYYY-MM-DD format"
                }
            }
        }
    },
    {
        "name": "book_appointment",
        "description": "Book a medical appointment for the caller once the phone number and slot have been explicitly confirmed.",
        "parameters": {
            "type": "object",
            "properties": {
                "doctor_id": {
                    "type": "string",
                    "description": "The ID of the doctor (e.g. 'doc-sarah-jenkins')"
                },
                "selected_date": {
                    "type": "string",
                    "description": "The confirmed appointment date in YYYY-MM-DD format"
                },
                "selected_time": {
                    "type": "string",
                    "description": "The confirmed appointment time (e.g., '09:00 AM' or '10:00 AM')"
                },
                "caller_phone_number": {
                    "type": "string",
                    "description": "The caller's verified phone number"
                },
                "patient_name": {
                    "type": "string",
                    "description": "Optional name of the patient"
                },
                "phone_confirmed_by_caller": {
                    "type": "boolean",
                    "description": "Must be TRUE. You must have read back the phone number and received caller confirmation before calling this tool."
                }
            },
            "required": ["doctor_id", "selected_date", "selected_time", "caller_phone_number", "phone_confirmed_by_caller"]
        }
    },
    {
        "name": "get_caller_appointments",
        "description": "Look up existing appointments for a caller using their spoken phone number.",
        "parameters": {
            "type": "object",
            "properties": {
                "caller_phone_number": {
                    "type": "string",
                    "description": "The caller's phone number"
                }
            },
            "required": ["caller_phone_number"]
        }
    },
    {
        "name": "cancel_appointment",
        "description": "Cancel an existing appointment after identifying it and obtaining caller confirmation.",
        "parameters": {
            "type": "object",
            "properties": {
                "appointment_id": {
                    "type": "string",
                    "description": "The ID of the appointment to cancel (e.g. 'APT-2026-1001')"
                },
                "caller_phone_number": {
                    "type": "string",
                    "description": "The caller's confirmed phone number"
                },
                "cancellation_confirmed_by_caller": {
                    "type": "boolean",
                    "description": "Must be TRUE. The caller must have explicitly confirmed they wish to cancel this specific appointment."
                }
            },
            "required": ["appointment_id", "caller_phone_number", "cancellation_confirmed_by_caller"]
        }
    }
]
