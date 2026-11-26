import asyncio
from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from app.database import AsyncSessionLocal, engine, Base
from app.models.doctor import Doctor
from app.models.slot import AppointmentSlot
from app.models.appointment import Appointment

DOCTORS_DATA = [
    {
        "id": "doc-sarah-jenkins",
        "name": "Dr. Sarah Jenkins",
        "specialty": "Cardiology",
        "qualifications": "MD, FACC - Harvard Medical School",
        "consultation_duration": 30,
        "consultation_fee": 180.0,
        "availability_status": "Available",
        "bio": "Board-certified cardiologist specializing in preventive cardiology, coronary artery disease, and heart rhythm management.",
        "experience_years": 16,
        "rating": 4.9,
        "languages": "English, Spanish"
    },
    {
        "id": "doc-marcus-vance",
        "name": "Dr. Marcus Vance",
        "specialty": "Dermatology",
        "qualifications": "MD, FAAD - Johns Hopkins University",
        "consultation_duration": 25,
        "consultation_fee": 150.0,
        "availability_status": "Available",
        "bio": "Expert in clinical dermatology, skin cancer screenings, acne therapies, and surgical mole removals.",
        "experience_years": 12,
        "rating": 4.8,
        "languages": "English"
    },
    {
        "id": "doc-elena-rodriguez",
        "name": "Dr. Elena Rodriguez",
        "specialty": "Pediatrics",
        "qualifications": "MD, FAAP - Stanford University School of Medicine",
        "consultation_duration": 30,
        "consultation_fee": 140.0,
        "availability_status": "Available",
        "bio": "Dedicated pediatrician providing comprehensive infant, child, and adolescent healthcare with an emphasis on preventive wellness.",
        "experience_years": 14,
        "rating": 4.95,
        "languages": "English, Spanish"
    },
    {
        "id": "doc-david-chen",
        "name": "Dr. David Chen",
        "specialty": "Orthopedics",
        "qualifications": "MD, FAAOS - Columbia University",
        "consultation_duration": 35,
        "consultation_fee": 195.0,
        "availability_status": "Available",
        "bio": "Orthopedic surgeon specializing in sports injuries, knee and hip arthroplasty, and joint reconstruction.",
        "experience_years": 18,
        "rating": 4.85,
        "languages": "English, Mandarin"
    },
    {
        "id": "doc-amara-patel",
        "name": "Dr. Amara Patel",
        "specialty": "Neurology",
        "qualifications": "MD, PhD, FAAN - Yale School of Medicine",
        "consultation_duration": 45,
        "consultation_fee": 220.0,
        "availability_status": "Available",
        "bio": "Neurologist focusing on headaches, migraines, stroke prevention, and neuromuscular disorders.",
        "experience_years": 15,
        "rating": 4.9,
        "languages": "English, Hindi"
    },
    {
        "id": "doc-robert-kim",
        "name": "Dr. Robert Kim",
        "specialty": "General Medicine",
        "qualifications": "MD - University of Washington School of Medicine",
        "consultation_duration": 20,
        "consultation_fee": 110.0,
        "availability_status": "Available",
        "bio": "Primary care physician managing chronic health conditions, seasonal ailments, health screenings, and routine physicals.",
        "experience_years": 9,
        "rating": 4.75,
        "languages": "English, Korean"
    },
    {
        "id": "doc-aisha-al-mansoor",
        "name": "Dr. Aisha Al-Mansoor",
        "specialty": "Psychiatry",
        "qualifications": "MD, FAPA - UCLA David Geffen School of Medicine",
        "consultation_duration": 50,
        "consultation_fee": 210.0,
        "availability_status": "Available",
        "bio": "Holistic psychiatrist focusing on adult anxiety disorders, depressive episodes, cognitive behavioral insights, and stress resilience.",
        "experience_years": 11,
        "rating": 4.9,
        "languages": "English, Arabic"
    },
    {
        "id": "doc-james-wilson",
        "name": "Dr. James Wilson",
        "specialty": "Oncology",
        "qualifications": "MD, FACP - Perelman School of Medicine, UPenn",
        "consultation_duration": 45,
        "consultation_fee": 250.0,
        "availability_status": "Available",
        "bio": "Consultant medical oncologist with extensive experience in targeted therapies, early diagnostic workups, and second opinions.",
        "experience_years": 21,
        "rating": 4.92,
        "languages": "English"
    }
]

SLOT_TIMES = [
    "09:00 AM",
    "10:00 AM",
    "11:30 AM",
    "02:00 PM",
    "03:30 PM",
    "04:30 PM"
]

async def seed_database(force_reseed: bool = False):
    """Seed the database with doctors, recurring slots, and initial sample appointments."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Check if already seeded
        existing_doc = await session.execute(select(Doctor).limit(1))
        if existing_doc.scalar_one_or_none() and not force_reseed:
            return

        # Seed doctors
        doctors = []
        for d in DOCTORS_DATA:
            doc = Doctor(**d)
            session.add(doc)
            doctors.append(doc)
        await session.flush()

        # Seed appointment slots for today and the next 7 days
        today = datetime.now(timezone.utc).date()
        all_slots = []
        for doc in doctors:
            for day_offset in range(1, 8):
                target_date = today + timedelta(days=day_offset)
                date_str = target_date.strftime("%Y-%m-%d")
                
                # Provide 4 slots per day per doctor
                for time_str in SLOT_TIMES[:4]:
                    slot_id = f"slot-{doc.id}-{date_str}-{time_str.replace(' ', '').replace(':', '')}"
                    slot = AppointmentSlot(
                        id=slot_id,
                        doctor_id=doc.id,
                        date=date_str,
                        time=time_str,
                        status="available"
                    )
                    session.add(slot)
                    all_slots.append((doc, slot))

        await session.flush()

        # Seed a couple of realistic existing appointments
        sample_date_1 = (today + timedelta(days=1)).strftime("%Y-%m-%d")
        sample_date_2 = (today + timedelta(days=2)).strftime("%Y-%m-%d")

        # Book first doctor's slot
        doc1 = doctors[0]
        slot1_id = f"slot-{doc1.id}-{sample_date_1}-0900AM"
        slot1 = await session.get(AppointmentSlot, slot1_id)
        if slot1:
            slot1.status = "booked"
            apt1 = Appointment(
                id="APT-2026-1001",
                patient_name="Michael Foster",
                phone_number="+1-555-234-5678",
                doctor_id=doc1.id,
                slot_id=slot1.id,
                appointment_date=sample_date_1,
                appointment_time="09:00 AM",
                status="Booked",
                reason="Routine cardiovascular follow-up"
            )
            session.add(apt1)

        # Book second doctor's slot
        doc2 = doctors[1]
        slot2_id = f"slot-{doc2.id}-{sample_date_2}-1000AM"
        slot2 = await session.get(AppointmentSlot, slot2_id)
        if slot2:
            slot2.status = "booked"
            apt2 = Appointment(
                id="APT-2026-1002",
                patient_name="Emily Davis",
                phone_number="+1-555-876-5432",
                doctor_id=doc2.id,
                slot_id=slot2.id,
                appointment_date=sample_date_2,
                appointment_time="10:00 AM",
                status="Booked",
                reason="Annual skin check"
            )
            session.add(apt2)

        await session.commit()

if __name__ == "__main__":
    asyncio.run(seed_database(force_reseed=True))
    print("Database seeding completed.")
