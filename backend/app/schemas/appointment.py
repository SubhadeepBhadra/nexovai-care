from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime

class AppointmentCreateRequest(BaseModel):
    doctor_id: str
    appointment_date: str = Field(..., description="Date in YYYY-MM-DD format")
    appointment_time: str = Field(..., description="Time e.g. '09:00 AM' or '14:30'")
    phone_number: str = Field(..., description="Patient contact phone number")
    patient_name: Optional[str] = "Anonymous Caller"
    reason: Optional[str] = "General Consultation"

class AppointmentCancelRequest(BaseModel):
    phone_number: str = Field(..., description="Caller verified phone number")
    reason: Optional[str] = "Patient requested cancellation"

class AppointmentResponse(BaseModel):
    id: str
    patient_name: Optional[str]
    phone_number: str
    doctor_id: str
    doctor_name: Optional[str] = None
    doctor_specialty: Optional[str] = None
    slot_id: Optional[str] = None
    appointment_date: str
    appointment_time: str
    status: str
    reason: Optional[str] = None
    created_at: datetime
    cancelled_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class AvailabilityQuery(BaseModel):
    doctor_id: Optional[str] = None
    doctor_name: Optional[str] = None
    specialty: Optional[str] = None
    date: Optional[str] = None
