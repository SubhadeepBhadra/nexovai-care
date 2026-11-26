import asyncio
import json
import re
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
from app.tools.appointment_tools import (
    execute_check_doctor_availability,
    execute_book_appointment,
    execute_get_caller_appointments,
    execute_cancel_appointment
)
from app.config import settings

class VoiceSimulatorAgent:
    """Autonomous conversational agent simulator for testing without external API keys.
    Runs the exact real database tools, phone confirmation rules, and voice turn-taking.
    """
    def __init__(self):
        self.caller_phone: Optional[str] = None
        self.phone_confirmed: bool = False
        self.selected_doctor_id: Optional[str] = None
        self.selected_doctor_name: Optional[str] = None
        self.selected_date: Optional[str] = None
        self.selected_time: Optional[str] = None
        self.pending_cancel_apt_id: Optional[str] = None
        self.pending_action: Optional[str] = None  # "confirm_phone_booking", "confirm_phone_cancel", "select_slot", "confirm_cancel"
        self.last_offered_slots: List[Dict[str, Any]] = []

    def extract_phone(self, text: str) -> Optional[str]:
        # Match patterns like +1-555-123-4567, 555-123-4567, 555 123 4567, or sequence of digits
        digits = re.sub(r"[^\d+]", "", text)
        if len(re.sub(r"[^\d]", "", digits)) >= 7:
            # Format nicely
            clean = re.sub(r"[^\d]", "", digits)
            if len(clean) == 10:
                return f"+1-{clean[:3]}-{clean[3:6]}-{clean[6:]}"
            return digits
        return None

    async def handle_user_message(self, user_text: str) -> Dict[str, Any]:
        text = user_text.strip().lower()
        events = []
        response_text = ""
        booking_data = None
        cancellation_data = None

        # 1. Check for cancellation intent
        if ("cancel" in text or "drop" in text or "reschedule" in text) and not self.pending_action:
            extracted = self.extract_phone(text)
            if extracted:
                self.caller_phone = extracted
                self.phone_confirmed = False
                self.pending_action = "confirm_phone_cancel"
                response_text = f"I can certainly help you cancel an appointment. Just to verify your identity, is your phone number {self.caller_phone}?"
            elif self.caller_phone and self.phone_confirmed:
                events.append({"type": "tool_call", "name": "get_caller_appointments", "message": f"Looking up appointments for {self.caller_phone}..."})
                result = await execute_get_caller_appointments(self.caller_phone)
                apts = result.get("appointments", [])
                if not apts:
                    response_text = f"I checked our records, but there are no active appointments found for {self.caller_phone}. Is there anything else I can assist with?"
                elif len(apts) == 1:
                    target = apts[0]
                    self.pending_cancel_apt_id = target["id"]
                    self.pending_action = "confirm_cancel"
                    response_text = f"I found your appointment {target['id']} with {target['doctor_name']} on {target['appointment_date']} at {target['appointment_time']}. Are you sure you would like to cancel this appointment?"
                else:
                    self.pending_action = "select_cancel_apt"
                    options = ", ".join([f"{a['id']} ({a['doctor_name']} on {a['appointment_date']} at {a['appointment_time']})" for a in apts])
                    response_text = f"You have multiple active appointments: {options}. Which appointment ID would you like to cancel?"
            else:
                self.pending_action = "awaiting_phone_cancel"
                response_text = "I would be happy to help you cancel an appointment. Could you please provide the phone number associated with your booking?"

        # 2. Handling pending phone confirmation for cancellation
        elif self.pending_action == "confirm_phone_cancel":
            if any(w in text for w in ["yes", "yeah", "correct", "right", "sure", "yep", "that is right", "it is"]):
                self.phone_confirmed = True
                self.pending_action = None
                events.append({"type": "tool_call", "name": "get_caller_appointments", "message": f"Verified caller {self.caller_phone}. Retrieving appointments..."})
                result = await execute_get_caller_appointments(self.caller_phone)
                apts = result.get("appointments", [])
                if not apts:
                    response_text = f"Thank you for confirming. I searched our system, but there are no active appointments under {self.caller_phone}. Would you like to schedule a new one?"
                elif len(apts) == 1:
                    target = apts[0]
                    self.pending_cancel_apt_id = target["id"]
                    self.pending_action = "confirm_cancel"
                    response_text = f"Thank you. I found an upcoming appointment with {target['doctor_name']} ({target['doctor_specialty']}) on {target['appointment_date']} at {target['appointment_time']}. Can you confirm you want to cancel this booking?"
                else:
                    self.pending_action = "select_cancel_apt"
                    options = "; ".join([f"{a['id']} with {a['doctor_name']} on {a['appointment_date']} at {a['appointment_time']}" for a in apts])
                    response_text = f"I found multiple appointments under your number: {options}. Which one would you like to cancel?"
            else:
                self.pending_action = "awaiting_phone_cancel"
                response_text = "My apologies. Could you please state your correct phone number again?"

        elif self.pending_action == "awaiting_phone_cancel":
            extracted = self.extract_phone(text)
            if extracted:
                self.caller_phone = extracted
                self.pending_action = "confirm_phone_cancel"
                response_text = f"Thank you. Just to confirm, is that phone number {self.caller_phone}?"
            else:
                response_text = "I didn't quite catch the phone number. Could you please repeat the digits clearly?"

        # 3. Handling selection from multiple appointments
        elif self.pending_action == "select_cancel_apt":
            match = re.search(r"apt-\d{4}-[a-zA-Z0-9]+", text, re.IGNORECASE)
            if match:
                self.pending_cancel_apt_id = match.group(0).upper()
                self.pending_action = "confirm_cancel"
                response_text = f"Got it. Are you sure you want to cancel appointment {self.pending_cancel_apt_id}?"
            else:
                response_text = "Please specify the appointment ID (for instance, APT-2026-1001) that you wish to cancel."

        # 4. Final confirmation for cancellation
        elif self.pending_action == "confirm_cancel":
            if any(w in text for w in ["yes", "yeah", "confirm", "please", "cancel it", "correct", "sure"]):
                events.append({"type": "tool_call", "name": "cancel_appointment", "message": f"Cancelling appointment {self.pending_cancel_apt_id}..."})
                cancel_res = await execute_cancel_appointment(
                    appointment_id=self.pending_cancel_apt_id,
                    caller_phone_number=self.caller_phone,
                    cancellation_confirmed_by_caller=True
                )
                self.pending_action = None
                self.pending_cancel_apt_id = None
                if cancel_res.get("status") == "success":
                    cancellation_data = cancel_res.get("cancellation_details")
                    response_text = cancel_res["cancellation_details"]["message"] + " You will receive a notification confirming this cancellation."
                else:
                    response_text = f"Could not cancel: {cancel_res.get('message')}"
            else:
                self.pending_action = None
                self.pending_cancel_apt_id = None
                response_text = "Understood. The appointment remains confirmed and will not be cancelled. How else can I assist you?"

        # 5. Handling phone confirmation for booking
        elif self.pending_action == "confirm_phone_booking":
            if any(w in text for w in ["yes", "yeah", "correct", "right", "sure", "yep", "that is right", "it is"]):
                self.phone_confirmed = True
                self.pending_action = None
                events.append({"type": "tool_call", "name": "book_appointment", "message": f"Booking slot with {self.selected_doctor_name} on {self.selected_date} at {self.selected_time} for {self.caller_phone}..."})
                book_res = await execute_book_appointment(
                    doctor_id=self.selected_doctor_id,
                    selected_date=self.selected_date,
                    selected_time=self.selected_time,
                    caller_phone_number=self.caller_phone,
                    patient_name="Caller",
                    phone_confirmed_by_caller=True
                )
                if book_res.get("status") == "success":
                    booking_data = book_res.get("booking_details")
                    response_text = (
                        f"Your appointment is confirmed! Appointment ID is {booking_data['appointment_id']} "
                        f"with {booking_data['doctor_name']} ({booking_data['specialty']}) on {booking_data['date']} "
                        f"at {booking_data['time']}. We look forward to seeing you!"
                    )
                else:
                    response_text = f"I'm sorry, an issue occurred while finalizing your booking: {book_res.get('message')}. Would you like to try another slot?"
            else:
                self.pending_action = "awaiting_phone_booking"
                response_text = "I apologize for mishearing. Could you please repeat your 10-digit phone number?"

        elif self.pending_action == "awaiting_phone_booking":
            extracted = self.extract_phone(text)
            if extracted:
                self.caller_phone = extracted
                self.pending_action = "confirm_phone_booking"
                response_text = f"Thank you. Let me read that back: is your phone number {self.caller_phone}?"
            else:
                response_text = "Please state your telephone number clearly so I can log your appointment."

        # 6. Handling slot selection when doctor and slots were offered
        elif self.pending_action == "select_slot" and ("at" in text or ":" in text or "am" in text or "pm" in text or "09" in text or "10" in text or "11" in text or "02" in text or "03" in text or "04" in text):
            # Match against currently open offered slots
            matched_slot = None
            for s in self.last_offered_slots:
                t_str = s["time"].lower()
                if t_str in text or t_str.replace(" ", "") in text or t_str[:2] in text:
                    matched_slot = s
                    break
            if matched_slot:
                self.selected_time = matched_slot["time"]
                self.selected_date = matched_slot["date"]
            elif self.last_offered_slots:
                self.selected_time = self.last_offered_slots[0]["time"]
                self.selected_date = self.last_offered_slots[0]["date"]

            if not self.caller_phone or not self.phone_confirmed:
                extracted = self.extract_phone(text)
                if extracted:
                    self.caller_phone = extracted
                    self.pending_action = "confirm_phone_booking"
                    response_text = f"Excellent! I have marked down {self.selected_time} on {self.selected_date}. Before I finalize, could you confirm: is your phone number {self.caller_phone}?"
                else:
                    self.pending_action = "awaiting_phone_booking"
                    response_text = f"I have selected {self.selected_time} on {self.selected_date} with {self.selected_doctor_name}. To complete the booking, could you please tell me your phone number?"
            else:
                # Phone already confirmed!
                events.append({"type": "tool_call", "name": "book_appointment", "message": f"Booking slot with {self.selected_doctor_name} on {self.selected_date} at {self.selected_time} for verified caller {self.caller_phone}..."})
                book_res = await execute_book_appointment(
                    doctor_id=self.selected_doctor_id,
                    selected_date=self.selected_date,
                    selected_time=self.selected_time,
                    caller_phone_number=self.caller_phone,
                    patient_name="Caller",
                    phone_confirmed_by_caller=True
                )
                if book_res.get("status") == "success":
                    booking_data = book_res.get("booking_details")
                    response_text = (
                        f"Great news! Your appointment has been booked. Reference ID: {booking_data['appointment_id']} "
                        f"with {booking_data['doctor_name']} on {booking_data['date']} at {booking_data['time']}."
                    )
                else:
                    response_text = f"Could not book that slot: {book_res.get('message')}. Would you like to check another time?"

        # 7. Check availability / Doctor inquiries / Booking intent
        elif any(k in text for k in ["book", "appointment", "doctor", "availability", "available", "schedule", "see", "visit", "cardiologist", "dermatologist", "pediatrician", "orthopedic", "neurologist", "psychiatrist"]):
            # Extract specialty or doctor name
            specialty = None
            for s in ["Cardiology", "Dermatology", "Pediatrics", "Orthopedics", "Neurology", "General Medicine", "Psychiatry", "Oncology"]:
                if s.lower() in text:
                    specialty = s
                    break
            if not specialty:
                if "heart" in text or "chest" in text:
                    specialty = "Cardiology"
                elif "skin" in text or "rash" in text:
                    specialty = "Dermatology"
                elif "child" in text or "baby" in text or "kid" in text:
                    specialty = "Pediatrics"
                elif "bone" in text or "joint" in text or "knee" in text:
                    specialty = "Orthopedics"
                elif "headache" in text or "brain" in text:
                    specialty = "Neurology"
                elif "anxiety" in text or "mental" in text:
                    specialty = "Psychiatry"

            doctor_name = None
            for doc in ["Sarah", "Jenkins", "Marcus", "Vance", "Elena", "Rodriguez", "David", "Chen", "Amara", "Patel", "Robert", "Kim", "Aisha", "Wilson"]:
                if doc.lower() in text:
                    doctor_name = doc
                    break

            events.append({
                "type": "tool_call",
                "name": "check_doctor_availability",
                "message": f"Checking doctor availability (Specialty: {specialty or 'Any'}, Doctor: {doctor_name or 'Any'})..."
            })
            
            avail_res = await execute_check_doctor_availability(
                doctor_name=doctor_name,
                specialty=specialty
            )
            slots = avail_res.get("available_slots", [])
            if slots:
                self.last_offered_slots = slots
                first_slot = slots[0]
                self.selected_doctor_id = first_slot["doctor_id"]
                self.selected_doctor_name = first_slot["doctor_name"]
                self.selected_date = first_slot["date"]
                self.selected_time = first_slot["time"]
                
                # Present 2-3 slots
                offered_times = [s["time"] for s in slots[:3]]
                self.pending_action = "select_slot"
                response_text = (
                    f"We have available appointments with {first_slot['doctor_name']} ({first_slot['specialty']}) "
                    f"on {first_slot['date']} at {', '.join(offered_times)}. Which of those times works best for you?"
                )
            else:
                response_text = "I checked our current schedules, but there are no immediate open slots for that specialty. Would you like me to check another date or doctor?"

        # 8. Greetings / General inquiry
        elif any(g in text for g in ["hello", "hi", "hey", "good morning", "good afternoon", "help"]):
            response_text = "Hello! Welcome to NexovAI Care. I'm your AI appointment assistant. I can check doctor availability, book appointments, or assist with cancellations. How may I help you today?"

        else:
            response_text = "I understand. I can help you check doctor availability, book an appointment, or cancel an existing reservation. Could you tell me which doctor or medical specialty you need?"

        return {
            "response": response_text,
            "events": events,
            "booking_data": booking_data,
            "cancellation_data": cancellation_data
        }
