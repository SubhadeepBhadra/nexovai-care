import React, { useState } from 'react';
import { ArrowRight, Activity, Calendar } from 'lucide-react';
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

// 24-hour Telemetry Data Points (Calls vs Booked vs Latency)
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

  // SVG Coordinates calculation for 280px tall chart
  const width = 640;
  const height = 200;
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
      {/* Stat Cards: 4 in a row, sharing 96px height on 4px/8px grid */}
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
          change="+100%"
        />
        <StatCard
          label="Cancelled & restored"
          value={stats ? stats.cancelled_appointments : '—'}
          subtext="Slot returned"
          change="0% lost"
        />
      </div>

      {/* Main Telemetry Chart Moment: 2/3 width grid with side department column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* The Telemetry Chart Card: The single focused moment of color */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-graphite-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-graphite-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-telemetry-accent" />
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-graphite-900 font-mono">
                    Voice Session Telemetry & Slot Conversion
                  </h2>
                </div>
                <p className="text-xs text-graphite-500 mt-0.5">
                  Hourly caller traffic, synthesized voice pipeline latency and slot reservation rate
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

            {/* SVG Telemetry Visualizer */}
            <div className="mt-4 relative">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible select-none">
                {/* Horizontal grid lines */}
                {[0, 20, 40, 60].map((val) => {
                  const y = height - (val / maxCalls) * (height - 30) - 20;
                  return (
                    <g key={val}>
                      <line
                        x1="35"
                        y1={y}
                        x2={width - 15}
                        y2={y}
                        stroke="#f4f4f5"
                        strokeWidth="1"
                      />
                      <text
                        x="24"
                        y={y + 3}
                        fill="#a1a1aa"
                        fontSize="9"
                        fontFamily="monospace"
                        textAnchor="end"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Vertical bars for Booked Appointments */}
                {points.map((p, i) => {
                  const barH = (p.booked / maxCalls) * (height - 30);
                  const barY = height - 20 - barH;
                  return (
                    <rect
                      key={`bar-${i}`}
                      x={p.x - 7}
                      y={barY}
                      width="14"
                      height={barH}
                      fill="#e4e4e7"
                      rx="2"
                    />
                  );
                })}

                {/* Primary Telemetry Area Fill */}
                <path d={areaD} fill="rgba(15, 118, 110, 0.08)" />

                {/* Primary Telemetry Trend Line */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data Points */}
                {points.map((p, i) => {
                  const isHovered = hoveredPoint === i;
                  return (
                    <g
                      key={`pt-${i}`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPoint(i)}
                    >
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isHovered ? 4.5 : 3}
                        fill="#ffffff"
                        stroke="#0f766e"
                        strokeWidth={isHovered ? 2.5 : 1.75}
                      />
                      {/* X Axis Time Labels */}
                      <text
                        x={p.x}
                        y={height - 4}
                        fill="#737373"
                        fontSize="9"
                        fontFamily="monospace"
                        textAnchor="middle"
                      >
                        {p.hour}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Inspection Readout Tag */}
              {hoveredPoint !== null && (
                <div className="mt-2 pt-2 border-t border-graphite-100 flex items-center justify-between text-xs font-mono text-graphite-600">
                  <div className="flex items-center gap-4">
                    <span>Period: <strong className="text-graphite-900">{TELEMETRY_SERIES[hoveredPoint].hour}</strong></span>
                    <span>Total sessions: <strong className="text-graphite-900">{TELEMETRY_SERIES[hoveredPoint].calls}</strong></span>
                    <span>Booked: <strong className="text-graphite-900">{TELEMETRY_SERIES[hoveredPoint].booked}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-telemetry-accent font-semibold">
                    <Activity className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>Pipeline latency: {TELEMETRY_SERIES[hoveredPoint].latency}ms</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Department Roster Strip */}
        <div className="bg-white rounded-lg border border-graphite-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-graphite-100 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-graphite-900 font-mono">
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

      {/* Upcoming Confirmed Table: Quiet, tabular numbers, hairline borders */}
      <div className="bg-white rounded-lg border border-graphite-200/80 p-5 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-graphite-100">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-graphite-900 font-mono">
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
                <tr className="border-b border-graphite-100 text-[10px] font-mono text-graphite-400 uppercase tracking-wider">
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
