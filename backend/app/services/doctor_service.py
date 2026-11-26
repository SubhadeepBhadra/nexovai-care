from typing import List, Optional, Dict, Any
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.doctor import Doctor
from app.models.slot import AppointmentSlot

class DoctorService:
    @staticmethod
    async def get_all_doctors(
        session: AsyncSession,
        search: Optional[str] = None,
        specialty: Optional[str] = None
    ) -> List[Doctor]:
        query = select(Doctor).options(selectinload(Doctor.slots))
        
        if specialty and specialty.strip() and specialty.lower() != "all":
            query = query.where(func.lower(Doctor.specialty) == specialty.lower().strip())
            
        if search and search.strip():
            term = f"%{search.strip().lower()}%"
            query = query.where(
                or_(
                    func.lower(Doctor.name).like(term),
                    func.lower(Doctor.specialty).like(term),
                    func.lower(Doctor.bio).like(term)
                )
            )
            
        result = await session.execute(query.order_by(Doctor.name))
        return list(result.scalars().all())

    @staticmethod
    async def get_doctor_by_id(session: AsyncSession, doctor_id: str) -> Optional[Doctor]:
        query = select(Doctor).options(selectinload(Doctor.slots)).where(Doctor.id == doctor_id)
        result = await session.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def get_specialties(session: AsyncSession) -> List[Dict[str, Any]]:
        query = (
            select(Doctor.specialty, func.count(Doctor.id).label("count"))
            .group_by(Doctor.specialty)
            .order_by(Doctor.specialty)
        )
        result = await session.execute(query)
        return [{"specialty": row[0], "doctor_count": row[1]} for row in result.all()]

    @staticmethod
    async def check_availability(
        session: AsyncSession,
        doctor_id: Optional[str] = None,
        doctor_name: Optional[str] = None,
        specialty: Optional[str] = None,
        date: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Query available slots matching criteria for agent and API."""
        query = (
            select(AppointmentSlot, Doctor)
            .join(Doctor, AppointmentSlot.doctor_id == Doctor.id)
            .where(AppointmentSlot.status == "available")
        )
        
        if doctor_id:
            query = query.where(Doctor.id == doctor_id)
        elif doctor_name:
            query = query.where(func.lower(Doctor.name).like(f"%{doctor_name.strip().lower()}%"))
            
        if specialty and specialty.lower() != "all":
            query = query.where(func.lower(Doctor.specialty).like(f"%{specialty.strip().lower()}%"))
            
        if date:
            query = query.where(AppointmentSlot.date == date)
            
        query = query.order_by(AppointmentSlot.date, AppointmentSlot.time).limit(15)
        result = await session.execute(query)
        
        availability_list = []
        for slot, doc in result.all():
            availability_list.append({
                "slot_id": slot.id,
                "doctor_id": doc.id,
                "doctor_name": doc.name,
                "specialty": doc.specialty,
                "consultation_fee": doc.consultation_fee,
                "date": slot.date,
                "time": slot.time,
                "status": slot.status
            })
        return availability_list
