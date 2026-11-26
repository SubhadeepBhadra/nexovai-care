from app.schemas.doctor import DoctorSchema, DoctorDetailSchema, SlotSchema, SpecialtyCount
from app.schemas.appointment import (
    AppointmentCreateRequest,
    AppointmentCancelRequest,
    AppointmentResponse,
    AvailabilityQuery
)

__all__ = [
    "DoctorSchema",
    "DoctorDetailSchema",
    "SlotSchema",
    "SpecialtyCount",
    "AppointmentCreateRequest",
    "AppointmentCancelRequest",
    "AppointmentResponse",
    "AvailabilityQuery"
]
