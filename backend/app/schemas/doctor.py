from pydantic import BaseModel, ConfigDict
from typing import List, Optional

class SlotSchema(BaseModel):
    id: str
    doctor_id: str
    date: str
    time: str
    status: str

    model_config = ConfigDict(from_attributes=True)

class DoctorBase(BaseModel):
    id: str
    name: str
    specialty: str
    qualifications: str
    consultation_duration: int
    consultation_fee: float
    availability_status: str
    bio: Optional[str] = None
    experience_years: int
    rating: float
    languages: str

class DoctorSchema(DoctorBase):
    model_config = ConfigDict(from_attributes=True)

class DoctorDetailSchema(DoctorSchema):
    slots: List[SlotSchema] = []

class SpecialtyCount(BaseModel):
    specialty: str
    doctor_count: int
