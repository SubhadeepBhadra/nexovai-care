import React from 'react';
import {
  UserCheck,
  CalendarDays,
  CalendarCheck,
  CalendarX2,
  PhoneCall,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { DashboardStats, Appointment, SpecialtyCount, Doctor } from '../types';

interface OverviewProps {
  stats: DashboardStats | null;
  appointments: Appointment[];
  specialties: SpecialtyCount[];
  doctors: Doctor[];
  onOpenCall: () => void;
  onNavigateTab: (tab: string) => void;
  onViewDoctorSlots: (doctor: Doctor) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  stats,
  appointments,
  specialties,
  doctors,
  onOpenCall,
  onNavigateTab,
  onViewDoctorSlots
}) => {
  const upcomingAppointments = appointments
    .filter((a) => a.status === 'Booked')
    .slice(0, 5);

  const maskPhone = (phone: string) => {
    if (!phone) return '—';
    const clean = phone.trim();
    if (clean.length > 8) {
      return `${clean.slice(0, 6)}***${clean.slice(-4)}`;
    }
    return clean;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Welcome Banner / Voice Assistant Callout */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-500/30 text-teal-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-teal-400" />
            <span>Autonomous Voice Pipeline v1.17</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            AI-Driven Medical Appointment Concierge
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed">
            Call our intelligent assistant to check doctor availability, book appointments, or cancel existing reservations. Phone numbers are verified verbally to ensure patient identity and prevent double booking.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              onClick={onOpenCall}
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-teal-500/20"
            >
              <PhoneCall className="w-4 h-4 fill-navy-950" />
              <span>Launch Voice Assistant</span>
            </button>
            <button
              onClick={() => onNavigateTab('doctors')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-white font-semibold text-xs sm:text-sm border border-slate-700 transition-colors"
            >
              <span>Explore Doctor Directory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Subtle decorative background icon */}
        <div className="absolute -right-6 -bottom-8 opacity-10 text-teal-400 pointer-events-none">
          <Stethoscope className="w-80 h-80" />
        </div>
      </div>

      {/* KPI Stat Cards (Real Live Database Metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Total Physicians"
          value={stats ? stats.total_doctors : '—'}
          subtext="Across 8 medical specialties"
          icon={UserCheck}
          colorVariant="teal"
        />
        <StatCard
          label="Available Slots"
          value={stats ? stats.available_slots : '—'}
          subtext="Next 7 days schedule"
          icon={CalendarDays}
          colorVariant="emerald"
        />
        <StatCard
          label="Confirmed Bookings"
          value={stats ? stats.booked_appointments : '—'}
          subtext="Active patient reservations"
          icon={CalendarCheck}
          colorVariant="blue"
        />
        <StatCard
          label="Cancelled Records"
          value={stats ? stats.cancelled_appointments : '—'}
          subtext="Restored to open availability"
          icon={CalendarX2}
          colorVariant="amber"
        />
      </div>

      {/* Content Columns: Upcoming Appointments & Medical Specialties */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Appointments Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-base text-slate-900">Upcoming Confirmed Appointments</h3>
              <p className="text-xs text-slate-500 font-medium">Real-time appointments confirmed through voice or API</p>
            </div>
            <button
              onClick={() => onNavigateTab('appointments')}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto mt-4">
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No active appointments booked yet. Try booking one via the voice assistant!
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                    <th className="pb-3">Reference ID</th>
                    <th className="pb-3">Patient</th>
                    <th className="pb-3">Doctor & Specialty</th>
                    <th className="pb-3">Schedule</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {upcomingAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 font-mono font-bold text-slate-800">{apt.id}</td>
                      <td className="py-3.5">
                        <div className="font-semibold text-slate-900">{apt.patient_name || 'Caller'}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{maskPhone(apt.phone_number)}</div>
                      </td>
                      <td className="py-3.5">
                        <div className="font-medium text-slate-800">{apt.doctor_name || apt.doctor_id}</div>
                        <div className="text-[11px] text-teal-700 font-semibold">{apt.doctor_specialty || 'General'}</div>
                      </td>
                      <td className="py-3.5">
                        <div className="font-medium text-slate-700">{apt.appointment_date}</div>
                        <div className="text-[11px] text-slate-400">{apt.appointment_time}</div>
                      </td>
                      <td className="py-3.5 text-right">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Specialties & Quick Availability */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">Medical Specialties</h3>
              <p className="text-xs text-slate-500 font-medium">Departments supported by the voice assistant</p>
            </div>

            <div className="mt-4 space-y-2.5">
              {specialties.map((s) => (
                <div
                  key={s.specialty}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-teal-50/60 border border-slate-200/70 transition-colors cursor-pointer"
                  onClick={() => onNavigateTab('doctors')}
                >
                  <span className="font-semibold text-xs text-slate-800">{s.specialty}</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-teal-700 shadow-2xs">
                    {s.doctor_count} {s.doctor_count === 1 ? 'Doctor' : 'Doctors'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>Double-Booking Protection</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Every slot is transaction-locked in SQLite. When an appointment is booked via voice, the slot updates immediately to prevent duplicate bookings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
