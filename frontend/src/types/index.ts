export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  consultation_duration: number;
  consultation_fee: number;
  availability_status: string;
  bio?: string;
  experience_years: number;
  rating: number;
  languages: string;
  slots?: Slot[];
}

export interface Slot {
  id: string;
  doctor_id: string;
  date: string;
  time: string;
  status: string;
}

export interface Appointment {
  id: string;
  patient_name: string;
  phone_number: string;
  doctor_id: string;
  doctor_name?: string;
  doctor_specialty?: string;
  slot_id?: string;
  appointment_date: string;
  appointment_time: string;
  status: 'Booked' | 'Cancelled';
  reason?: string;
  created_at: string;
  cancelled_at?: string;
}

export interface DashboardStats {
  total_doctors: number;
  available_slots: number;
  booked_appointments: number;
  cancelled_appointments: number;
}

export interface SpecialtyCount {
  specialty: string;
  doctor_count: number;
}

export interface TranscriptMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
}

export interface ToolEvent {
  id: string;
  tool: string;
  message: string;
  timestamp: string;
}

export interface BookingDetails {
  appointment_id: string;
  doctor_name: string;
  specialty: string;
  date: string;
  time: string;
  patient_name?: string;
  phone_number: string;
  status: string;
  message: string;
}

export interface CancellationDetails {
  appointment_id: string;
  doctor_name: string;
  date: string;
  time: string;
  phone_number: string;
  status: string;
  message: string;
}

export interface VoiceStatus {
  pipecat_version: string;
  live_pipeline_available: boolean;
  missing_credentials: string[];
  models: {
    llm: string;
    stt: string;
    tts_voice_id: string;
  };
  transport: string;
  simulation_fallback_available: boolean;
  instructions: string;
}
