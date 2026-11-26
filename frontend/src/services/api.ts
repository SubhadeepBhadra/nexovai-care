import {
  Doctor,
  Appointment,
  DashboardStats,
  SpecialtyCount,
  VoiceStatus,
  Slot
} from '../types';

const API_BASE = '/api';

export async function fetchStats(): Promise<DashboardStats> {
  const res = await fetch(`${API_BASE}/appointments/stats/overview`);
  if (!res.ok) throw new Error('Failed to fetch dashboard statistics');
  return res.json();
}

export async function fetchDoctors(search?: string, specialty?: string): Promise<Doctor[]> {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (specialty && specialty !== 'all') params.append('specialty', specialty);

  const res = await fetch(`${API_BASE}/doctors?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch doctors list');
  return res.json();
}

export async function fetchDoctorDetail(doctorId: string): Promise<Doctor> {
  const res = await fetch(`${API_BASE}/doctors/${doctorId}`);
  if (!res.ok) throw new Error('Failed to fetch doctor details');
  return res.json();
}

export async function fetchSpecialties(): Promise<SpecialtyCount[]> {
  const res = await fetch(`${API_BASE}/specialties`);
  if (!res.ok) throw new Error('Failed to fetch medical specialties');
  return res.json();
}

export async function fetchAppointments(status?: string, search?: string, phone?: string): Promise<Appointment[]> {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.append('status', status);
  if (search) params.append('search', search);
  if (phone) params.append('phone_number', phone);

  const res = await fetch(`${API_BASE}/appointments?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch appointments list');
  return res.json();
}

export async function cancelAppointment(appointmentId: string, phoneNumber: string, reason?: string) {
  const res = await fetch(`${API_BASE}/appointments/${appointmentId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone_number: phoneNumber,
      reason: reason || 'Patient cancelled via dashboard'
    })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Cancellation failed');
  }
  return res.json();
}

export async function checkAvailability(params: {
  doctorId?: string;
  doctorName?: string;
  specialty?: string;
  date?: string;
}): Promise<{ total_available: number; slots: Slot[] }> {
  const query = new URLSearchParams();
  if (params.doctorId) query.append('doctor_id', params.doctorId);
  if (params.doctorName) query.append('doctor_name', params.doctorName);
  if (params.specialty && params.specialty !== 'all') query.append('specialty', params.specialty);
  if (params.date) query.append('date', params.date);

  const res = await fetch(`${API_BASE}/availability?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to check availability');
  return res.json();
}

export async function fetchVoiceStatus(): Promise<VoiceStatus> {
  const res = await fetch(`${API_BASE}/voice/status`);
  if (!res.ok) throw new Error('Failed to fetch voice pipeline status');
  return res.json();
}
