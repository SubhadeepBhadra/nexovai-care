from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional, Dict, Any

from app.database import get_db
from app.services.appointment_service import AppointmentService
from app.models.doctor import Doctor
from app.models.slot import AppointmentSlot
from app.models.appointment import Appointment
from app.schemas.appointment import (
    AppointmentCreateRequest,
    AppointmentCancelRequest,
    AppointmentResponse
)

router = APIRouter(prefix="/api", tags=["Appointments"])

@router.get("/appointments/stats/overview")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Return live database counts for the overview dashboard."""
    # Total doctors
    doc_res = await db.execute(select(func.count(Doctor.id)))
    total_doctors = doc_res.scalar_one_or_none() or 0

    # Available slots
    slot_res = await db.execute(select(func.count(AppointmentSlot.id)).where(AppointmentSlot.status == "available"))
    available_slots = slot_res.scalar_one_or_none() or 0

    # Booked appointments
    booked_res = await db.execute(select(func.count(Appointment.id)).where(Appointment.status == "Booked"))
    booked_appointments = booked_res.scalar_one_or_none() or 0

    # Cancelled appointments
    cancelled_res = await db.execute(select(func.count(Appointment.id)).where(Appointment.status == "Cancelled"))
    cancelled_appointments = cancelled_res.scalar_one_or_none() or 0

    return {
        "total_doctors": total_doctors,
        "available_slots": available_slots,
        "booked_appointments": booked_appointments,
        "cancelled_appointments": cancelled_appointments
    }

@router.get("/appointments")
async def list_appointments(
    status: Optional[str] = Query(None, description="Filter by status: 'Booked', 'Cancelled', or 'all'"),
    phone_number: Optional[str] = Query(None, description="Filter by patient phone number"),
    search: Optional[str] = Query(None, description="Search by patient name, doctor, or ID"),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve appointments with filtering and search."""
    return await AppointmentService.get_all_appointments(
        db,
        status=status,
        phone_number=phone_number,
        search=search
    )

@router.get("/appointments/{appointment_id}")
async def get_appointment(
    appointment_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Retrieve single appointment by ID."""
    apt = await AppointmentService.get_appointment_by_id(db, appointment_id)
    if not apt:
        raise HTTPException(status_code=404, detail=f"Appointment '{appointment_id}' not found.")
    return apt

@router.post("/appointments")
async def create_appointment(
    req: AppointmentCreateRequest,
    db: AsyncSession = Depends(get_db)
):
    """Book an appointment with double-booking prevention."""
    try:
        return await AppointmentService.book_appointment(db, req)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Booking failed: {str(e)}")

@router.post("/appointments/{appointment_id}/cancel")
async def cancel_appointment(
    appointment_id: str,
    req: AppointmentCancelRequest,
    db: AsyncSession = Depends(get_db)
):
    """Cancel an appointment and restore slot availability."""
    try:
        return await AppointmentService.cancel_appointment(
            session=db,
            appointment_id=appointment_id,
            phone_number=req.phone_number,
            reason=req.reason
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cancellation failed: {str(e)}")
