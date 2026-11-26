from sqlalchemy import Column, String, Integer, Float, Text
from sqlalchemy.orm import relationship
from app.database import Base

class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    specialty = Column(String, nullable=False, index=True)
    qualifications = Column(String, nullable=False)
    consultation_duration = Column(Integer, default=30)  # in minutes
    consultation_fee = Column(Float, nullable=False)
    availability_status = Column(String, default="Available")  # Available, Busy, On Leave
    bio = Column(Text, nullable=True)
    experience_years = Column(Integer, default=10)
    rating = Column(Float, default=4.8)
    languages = Column(String, default="English")

    # Relationships
    slots = relationship("AppointmentSlot", back_populates="doctor", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="doctor")
