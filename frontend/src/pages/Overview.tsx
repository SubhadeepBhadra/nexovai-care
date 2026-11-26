import React from 'react';
import {
  Users,
  CalendarCheck,
  ClipboardCheck,
  RefreshCw,
  ArrowRight,
  Clock,
  Calendar,
  ShieldCheck,
  Building2,
  PhoneCall
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { DashboardStats, Appointment, SpecialtyCount, Doctor } from '../types';

interface OverviewProps {
  stats: DashboardStats | null;
  appointments: Appointment[];
  specialties: SpecialtyCount[];
  doctors: Doctor[];
  onNavigateTab: (tab: string) => void;
  onViewDoctorSlots: (doctor: Doctor) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  stats,
  appointments,
  specialties,
  doctors,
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
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Welcome & Clinic Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <span>Clinic Operations Live • SQLite Integrated</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Doctor Appointments & Clinic Schedule
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Welcome to the NexovAI Care Center. Review physician availability, manage patient consultations, and track real-time bookings across 8 medical specialties.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigateTab('doctors')}
            className="h-10 px-5 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-all shadow-sm flex items-center gap-2"
          >
            <span>Browse Physicians</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigateTab('appointments')}
            className="h-10 px-4 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200 flex items-center gap-2"
          >
            <Calendar className="w-4 h-4 text-slate-500" />
            <span>View All Records</span>
          </button>
        </div>
      </div>

      {/* 4 Clinical Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Physicians"
          value={stats ? stats.total_doctors : '8'}
          subtext="8 medical specialties"
          change="Available"
          icon={<Users className="w-5 h-5 text-teal-600" />}
          iconBg="bg-teal-50"
        />
        <StatCard
          label="Open Consultation Slots"
          value={stats ? stats.available_slots : '208'}
          subtext="Upcoming 7 days"
          change="Real-time"
          icon={<CalendarCheck className="w-5 h-5 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
        <StatCard
          label="Confirmed Bookings"
          value={stats ? stats.booked_appointments : '16'}
          subtext="Active patient visits"
          change="Updated"
          icon={<ClipboardCheck className="w-5 h-5 text-blue-600" />}
          iconBg="bg-blue-50"
        />
        <StatCard
          label="Cancelled & Restored"
          value={stats ? stats.cancelled_appointments : '7'}
          subtext="Slots returned to clinic"
          change="0% lost"
          icon={<RefreshCw className="w-5 h-5 text-violet-600" />}
          iconBg="bg-violet-50"
        />
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Upcoming Appointments & Specialties */}
        <div className="lg:col-span-8 space-y-6">
          {/* Upcoming Confirmed Appointments Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Upcoming Confirmed Appointments</h3>
                <p className="text-xs text-slate-500 mt-0.5">Recent consultations scheduled across clinic reception</p>
              </div>
              <button
                onClick={() => onNavigateTab('appointments')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1 transition-colors"
              >
                <span>Full registry ({appointments.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              {upcomingAppointments.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  No confirmed appointments recorded today.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                    <tr>
                      <th className="px-5 py-3">Patient / Phone</th>
                      <th className="px-5 py-3">Doctor & Specialty</th>
                      <th className="px-5 py-3">Date & Time</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {upcomingAppointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">
                            {apt.patient_name || 'Caller'}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                            {maskPhone(apt.phone_number)}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-slate-800">{apt.doctor_name || 'Assigned Physician'}</div>
                          <div className="text-[11px] text-teal-600 font-medium">{apt.doctor_specialty || 'General'}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-slate-800">{apt.appointment_date}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{apt.appointment_time}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>Confirmed</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Department Directory Quick-Grid */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Medical Specialties & Departments</h3>
                <p className="text-xs text-slate-500 mt-0.5">Browse available specialties to find specialists and open slots</p>
              </div>
              <button
                onClick={() => onNavigateTab('doctors')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1 transition-colors"
              >
                <span>View all physicians</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              {specialties.map((item) => {
                const docInSpec = doctors.find((d) => d.specialty.toLowerCase() === item.specialty.toLowerCase());
                return (
                  <button
                    key={item.specialty}
                    onClick={() => {
                      if (docInSpec) {
                        onViewDoctorSlots(docInSpec);
                      } else {
                        onNavigateTab('doctors');
                      }
                    }}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-teal-50/60 hover:border-teal-200 transition-all text-left group"
                  >
                    <div className="text-xs font-bold text-slate-800 group-hover:text-teal-700 transition-colors">
                      {item.specialty}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
                      <span>{item.doctor_count} {item.doctor_count === 1 ? 'physician' : 'physicians'}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Clinic Hours & Clinical Guidelines */}
        <div className="lg:col-span-4 space-y-6">
          {/* Clinic Hours & Facility Information */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 text-slate-900">
              <Building2 className="w-5 h-5 text-teal-600" />
              <h3 className="text-sm font-bold">Clinic Hours & Outpatient Info</h3>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Regular Consultations</span>
                <span className="font-semibold text-slate-800">08:00 AM – 06:00 PM</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Weekend Outpatient</span>
                <span className="font-semibold text-slate-800">09:00 AM – 02:00 PM</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Emergency & Helpline</span>
                <span className="font-semibold text-teal-600">+1-555-NEXOVAI</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">Database Engine</span>
                <span className="font-mono text-[11px] text-slate-700">SQLite Async WAL</span>
              </div>
            </div>
          </div>

          {/* Clinical Booking Guidelines */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 text-slate-900">
              <ShieldCheck className="w-5 h-5 text-teal-600" />
              <h3 className="text-sm font-bold">Appointment Policies</h3>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <div className="font-semibold text-slate-800">Phone-Verified Identity</div>
                <div className="text-[11px] text-slate-500 leading-relaxed">
                  Every booking is verified against the patient's spoken or registered telephone number.
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <div className="font-semibold text-slate-800">Real-Time Slot Protection</div>
                <div className="text-[11px] text-slate-500 leading-relaxed">
                  Transactional locking prevents double-booking across all doctor schedules.
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <div className="font-semibold text-slate-800">Zero-Waste Cancellation</div>
                <div className="text-[11px] text-slate-500 leading-relaxed">
                  Cancelled appointments immediately release slots back into the active clinic pool.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
