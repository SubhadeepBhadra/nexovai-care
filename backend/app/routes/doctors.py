from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional, Dict, Any

from app.database import get_db
from app.services.doctor_service import DoctorService
from app.schemas.doctor import DoctorSchema, DoctorDetailSchema, SpecialtyCount

router = APIRouter(prefix="/api", tags=["Doctors & Availability"])

@router.get("/doctors", response_model=List[DoctorSchema])
async def list_doctors(
    search: Optional[str] = Query(None, description="Search by name, specialty, or bio"),
    specialty: Optional[str] = Query(None, description="Filter by specialty"),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all medical doctors with optional search and specialty filtering."""
    doctors = await DoctorService.get_all_doctors(db, search=search, specialty=specialty)
    return doctors

@router.get("/doctors/{doctor_id}", response_model=DoctorDetailSchema)
async def get_doctor_detail(
    doctor_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Retrieve doctor details including upcoming consultation slots."""
    doctor = await DoctorService.get_doctor_by_id(db, doctor_id)
    if not doctor:
        raise HTTPException(status_code=404, detail=f"Doctor with ID '{doctor_id}' was not found.")
    return doctor

@router.get("/specialties", response_model=List[SpecialtyCount])
async def list_specialties(db: AsyncSession = Depends(get_db)):
    """Retrieve available medical specialties with doctor counts."""
    return await DoctorService.get_specialties(db)

@router.get("/availability")
async def check_availability(
    doctor_id: Optional[str] = Query(None, description="Specific doctor ID"),
    doctor_name: Optional[str] = Query(None, description="Doctor name keyword"),
    specialty: Optional[str] = Query(None, description="Medical specialty"),
    date: Optional[str] = Query(None, description="Date in YYYY-MM-DD format"),
    db: AsyncSession = Depends(get_db)
):
    """Query available slots matching doctor, specialty, or date criteria."""
    slots = await DoctorService.check_availability(
        db,
        doctor_id=doctor_id,
        doctor_name=doctor_name,
        specialty=specialty,
        date=date
    )
    return {
        "status": "success",
        "total_available": len(slots),
        "slots": slots
    }
