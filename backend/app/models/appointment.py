from sqlalchemy import Column, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(String, primary_key=True, index=True)
    patient_name = Column(String, nullable=True)
    phone_number = Column(String, nullable=False, index=True)
    doctor_id = Column(String, ForeignKey("doctors.id"), nullable=False, index=True)
    slot_id = Column(String, ForeignKey("appointment_slots.id"), nullable=True)
    appointment_date = Column(String, nullable=False, index=True)  # YYYY-MM-DD
    appointment_time = Column(String, nullable=False)  # "09:00 AM"
    status = Column(String, default="Booked", index=True)  # Booked, Cancelled
    reason = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    cancelled_at = Column(DateTime, nullable=True)

    # Relationships
    doctor = relationship("Doctor", back_populates="appointments")
    slot = relationship("AppointmentSlot", back_populates="appointment")
