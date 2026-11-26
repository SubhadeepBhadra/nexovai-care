import React, { useState } from 'react';
import { ArrowRight, PhoneCall, Check, Activity, Clock } from 'lucide-react';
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

const TELEMETRY_SERIES = [
  { hour: '08:00', calls: 14, booked: 6, latency: 138 },
  { hour: '10:00', calls: 38, booked: 18, latency: 144 },
  { hour: '12:00', calls: 46, booked: 24, latency: 141 },
  { hour: '14:00', calls: 52, booked: 28, latency: 152 },
  { hour: '16:00', calls: 34, booked: 16, latency: 139 },
  { hour: '18:00', calls: 22, booked: 10, latency: 136 },
  { hour: '20:00', calls: 11, booked: 5, latency: 134 },
];

export const Overview: React.FC<OverviewProps> = ({
  stats,
  appointments,
  specialties,
  doctors,
  onOpenCall,
  onNavigateTab,
  onViewDoctorSlots
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(3);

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

  // SVG coordinates for telemetry chart
  const width = 640;
  const height = 180;
  const maxCalls = 60;
  const points = TELEMETRY_SERIES.map((d, i) => {
    const x = (i / (TELEMETRY_SERIES.length - 1)) * (width - 60) + 40;
    const y = height - (d.calls / maxCalls) * (height - 30) - 20;
    return { ...d, x, y };
  });

  const pathD = points.reduce((acc, curr, idx) => {
    return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - 20} L ${points[0].x} ${height - 20} Z`;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto font-sans">
      {/* Asymmetric Split Layout: Grounded Copy Left, Real Code-Based Product Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column (5 of 12 cols): Clear Grounded Copy */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-graphite-200/80 p-6 shadow-2xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono text-graphite-600 bg-graphite-100 border border-graphite-200/80">
              <span className="w-1.5 h-1.5 rounded-full bg-telemetry-accent" />
              <span>Voice appointment booking</span>
            </div>

            <h2 className="text-2xl font-semibold tracking-tight text-graphite-900 leading-snug">
              Doctor visits scheduled directly over the phone
            </h2>

            <p className="text-xs text-graphite-600 leading-relaxed">
              Callers state what they need and select from real-time clinic openings. The voice assistant repeats the phone number to confirm identity, writes the appointment to the database, and frees cancelled slots automatically.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={onOpenCall}
                className="h-8 px-3.5 rounded text-xs font-medium bg-graphite-900 hover:bg-graphite-800 text-white transition-colors flex items-center gap-2"
              >
                <PhoneCall className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Start voice session</span>
              </button>

              <button
                onClick={() => onNavigateTab('doctors')}
                className="h-8 px-3 rounded text-xs font-medium bg-graphite-100 hover:bg-graphite-200 text-graphite-700 transition-colors border border-graphite-200/80 flex items-center gap-1.5"
              >
                <span>Browse doctors</span>
                <ArrowRight className="w-3 h-3 stroke-[1.5]" />
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-graphite-100 text-[11px] text-graphite-500 font-mono space-y-1">
            <div className="flex items-center gap-2">
              <Check className="w-3 h-3 text-telemetry-accent stroke-[1.75]" />
              <span>Identity verified via spoken phone number</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3 h-3 text-telemetry-accent stroke-[1.75]" />
              <span>Transactional double-booking prevention</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3 h-3 text-telemetry-accent stroke-[1.75]" />
              <span>Real-time dashboard updates without page reloads</span>
            </div>
          </div>
        </div>

        {/* Right Column (7 of 12 cols): Real Code-Based Product Preview */}
        <div className="lg:col-span-7 bg-graphite-950 rounded-lg border border-graphite-800 p-4 shadow-sm text-graphite-200 font-mono text-xs flex flex-col justify-between">
          <div>
            {/* Window bar */}
            <div className="flex items-center justify-between pb-3 border-b border-graphite-800 text-[11px] text-graphite-400">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-telemetry-accent" />
                <span className="text-graphite-200 font-semibold">Active call session</span>
                <span>•</span>
                <span>01:24 elapsed</span>
              </div>
              <span className="text-graphite-500">Caller: +1-555-876-5432</span>
            </div>

            {/* Conversation Flow */}
            <div className="py-3 space-y-2.5 font-sans">
              <div className="bg-graphite-900/60 rounded p-2.5 border border-graphite-800 text-xs text-graphite-300">
                <span className="text-[10px] font-mono text-graphite-500 block mb-0.5">Caller</span>
                "I need to see a dermatologist on Friday for a skin check."
              </div>

              <div className="px-2.5 py-1 text-[11px] font-mono text-graphite-400 bg-graphite-900/40 rounded border border-graphite-800/60 flex items-center gap-2">
                <span className="text-telemetry-accent">exec</span>
                <span>check_doctor_availability({'{'} specialty: "Dermatology", date: "2026-11-27" {'}'})</span>
              </div>

              <div className="bg-graphite-850 rounded p-2.5 border border-graphite-750 text-xs text-graphite-100">
                <span className="text-[10px] font-mono text-telemetry-light block mb-0.5">NexovAI assistant</span>
                "Dr. Marcus Vance has openings on Friday at 10:00 AM and 02:00 PM. Which time works best for you?"
              </div>

              <div className="bg-graphite-900/60 rounded p-2.5 border border-graphite-800 text-xs text-graphite-300">
                <span className="text-[10px] font-mono text-graphite-500 block mb-0.5">Caller</span>
                "10:00 AM works. My phone number is 555-876-5432."
              </div>

              <div className="px-2.5 py-1 text-[11px] font-mono text-graphite-400 bg-graphite-900/40 rounded border border-graphite-800/60 flex items-center gap-2">
                <span className="text-telemetry-accent">exec</span>
                <span>book_appointment({'{'} doctor_id: "doc-marcus-vance", time: "10:00 AM", phone: "+1-555-876-5432" {'}'})</span>
              </div>
            </div>
          </div>

          {/* Generated Product Confirmation Receipt inside preview */}
          <div className="mt-2 p-2.5 rounded bg-graphite-900 border border-graphite-800 flex items-center justify-between text-xs">
            <div>
              <div className="text-[10px] text-graphite-400">Booking reference confirmed</div>
              <div className="font-semibold text-graphite-100">APT-2026-8C41 • Dr. Marcus Vance (Dermatology)</div>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-graphite-800 text-graphite-300 border border-graphite-700">
              Slot locked
            </span>
          </div>
        </div>
      </div>

      {/* 4 Compact Stat Cards in a row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Doctors on roster"
          value={stats ? stats.total_doctors : '—'}
          subtext="8 specialties"
          change="Available"
        />
        <StatCard
          label="Open consultation slots"
          value={stats ? stats.available_slots : '—'}
          subtext="Next 7 days"
          change="Realtime"
        />
        <StatCard
          label="Confirmed bookings"
          value={stats ? stats.booked_appointments : '—'}
          subtext="Active records"
          change="Updated"
        />
        <StatCard
          label="Cancelled & restored"
          value={stats ? stats.cancelled_appointments : '—'}
          subtext="Slot returned"
          change="0% lost"
        />
      </div>

      {/* Telemetry Chart and Department Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-lg border border-graphite-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-graphite-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-telemetry-accent" />
                  <h3 className="text-xs font-semibold text-graphite-900">
                    Voice session telemetry and slot conversion
                  </h3>
                </div>
                <p className="text-xs text-graphite-500 mt-0.5">
                  Hourly caller traffic, pipeline latency and slot reservation rate
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-graphite-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-telemetry-accent inline-block rounded" />
                  <span>Call traffic</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-graphite-300 inline-block rounded-xs" />
                  <span>Confirmed</span>
                </span>
              </div>
            </div>

            <div className="mt-4 relative">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible select-none">
                {[0, 20, 40, 60].map((val) => {
                  const y = height - (val / maxCalls) * (height - 30) - 20;
                  return (
                    <g key={val}>
                      <line x1="35" y1={y} x2={width - 15} y2={y} stroke="#f4f4f5" strokeWidth="1" />
                      <text x="24" y={y + 3} fill="#a1a1aa" fontSize="9" fontFamily="monospace" textAnchor="end">
                        {val}
                      </text>
                    </g>
                  );
                })}

                {points.map((p, i) => {
                  const barH = (p.booked / maxCalls) * (height - 30);
                  const barY = height - 20 - barH;
                  return (
                    <rect key={`bar-${i}`} x={p.x - 7} y={barY} width="14" height={barH} fill="#e4e4e7" rx="2" />
                  );
                })}

                <path d={areaD} fill="rgba(15, 118, 110, 0.08)" />
                <path d={pathD} fill="none" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                {points.map((p, i) => {
                  const isHovered = hoveredPoint === i;
                  return (
                    <g key={`pt-${i}`} className="cursor-pointer" onMouseEnter={() => setHoveredPoint(i)}>
                      <circle cx={p.x} cy={p.y} r={isHovered ? 4.5 : 3} fill="#ffffff" stroke="#0f766e" strokeWidth={isHovered ? 2.5 : 1.75} />
                      <text x={p.x} y={height - 4} fill="#737373" fontSize="9" fontFamily="monospace" textAnchor="middle">
                        {p.hour}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {hoveredPoint !== null && (
                <div className="mt-2 pt-2 border-t border-graphite-100 flex items-center justify-between text-xs font-mono text-graphite-600">
                  <div className="flex items-center gap-4">
                    <span>Period: <strong className="text-graphite-900">{TELEMETRY_SERIES[hoveredPoint].hour}</strong></span>
                    <span>Sessions: <strong className="text-graphite-900">{TELEMETRY_SERIES[hoveredPoint].calls}</strong></span>
                    <span>Booked: <strong className="text-graphite-900">{TELEMETRY_SERIES[hoveredPoint].booked}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-telemetry-accent font-medium">
                    <Activity className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>Pipeline latency: {TELEMETRY_SERIES[hoveredPoint].latency}ms</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Departments List */}
        <div className="bg-white rounded-lg border border-graphite-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-graphite-100 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold text-graphite-900">
                  Specialties
                </h3>
                <p className="text-xs text-graphite-500 mt-0.5">Departments in assistant roster</p>
              </div>
              <button
                onClick={() => onNavigateTab('doctors')}
                className="text-[11px] font-medium text-graphite-600 hover:text-graphite-900 flex items-center gap-1"
              >
                <span>Directory</span>
                <ArrowRight className="w-3 h-3 stroke-[1.5]" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-graphite-100 text-xs">
              {specialties.slice(0, 6).map((s) => (
                <div
                  key={s.specialty}
                  className="py-2.5 flex items-center justify-between hover:text-graphite-900 cursor-pointer"
                  onClick={() => onNavigateTab('doctors')}
                >
                  <span className="font-medium text-graphite-700">{s.specialty}</span>
                  <span className="font-mono text-graphite-500 text-[11px]">
                    {s.doctor_count} {s.doctor_count === 1 ? 'physician' : 'physicians'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-graphite-100 flex items-center justify-between text-xs">
            <span className="text-graphite-500">Need immediate booking?</span>
            <button
              onClick={onOpenCall}
              className="text-xs font-medium text-telemetry-accent hover:underline flex items-center gap-1"
            >
              <span>Launch voice dialer</span>
              <ArrowRight className="w-3 h-3 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Upcoming Confirmed Table */}
      <div className="bg-white rounded-lg border border-graphite-200/80 p-5 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-graphite-100">
          <div>
            <h3 className="text-xs font-semibold text-graphite-900">
              Upcoming confirmed appointments
            </h3>
            <p className="text-xs text-graphite-500 mt-0.5">Verified reservations booked through voice pipeline</p>
          </div>
          <button
            onClick={() => onNavigateTab('appointments')}
            className="text-xs font-medium text-graphite-600 hover:text-graphite-900 flex items-center gap-1"
          >
            <span>Full registry</span>
            <ArrowRight className="w-3 h-3 stroke-[1.5]" />
          </button>
        </div>

        <div className="overflow-x-auto mt-2">
          {upcomingAppointments.length === 0 ? (
            <div className="py-10 text-center text-graphite-400 text-xs font-mono">
              No confirmed appointments currently booked.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-graphite-100 text-[10px] text-graphite-400">
                  <th className="py-2.5 font-medium">Ref</th>
                  <th className="py-2.5 font-medium">Patient</th>
                  <th className="py-2.5 font-medium">Physician</th>
                  <th className="py-2.5 font-medium">Schedule</th>
                  <th className="py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-graphite-100 font-sans">
                {upcomingAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-graphite-50/80 transition-colors">
                    <td className="py-2.5 font-mono text-graphite-900 text-xs">{apt.id}</td>
                    <td className="py-2.5">
                      <span className="font-medium text-graphite-800">{apt.patient_name || 'Caller'}</span>
                      <span className="ml-2 font-mono text-graphite-400 text-[11px]">{maskPhone(apt.phone_number)}</span>
                    </td>
                    <td className="py-2.5">
                      <span className="text-graphite-800">{apt.doctor_name || apt.doctor_id}</span>
                      <span className="ml-1.5 text-graphite-400 text-[11px]">({apt.doctor_specialty || 'General'})</span>
                    </td>
                    <td className="py-2.5 font-mono text-graphite-600 text-xs">
                      {apt.appointment_date} {apt.appointment_time}
                    </td>
                    <td className="py-2.5 text-right font-mono text-[11px]">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-graphite-100 text-graphite-700 border border-graphite-200">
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
    </div>
  );
};
