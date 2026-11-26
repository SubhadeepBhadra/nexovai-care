import React, { useState } from 'react';
import { Search, Calendar, Phone, CheckCircle2, XCircle } from 'lucide-react';
import { Appointment } from '../types';

interface AppointmentsProps {
  appointments: Appointment[];
  onOpenCancelModal: (appointment: Appointment) => void;
  onRefresh: () => void;
}

export const Appointments: React.FC<AppointmentsProps> = ({
  appointments,
  onOpenCancelModal
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Booked' | 'Cancelled'>('all');

  const filtered = appointments.filter((apt) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      apt.id.toLowerCase().includes(term) ||
      (apt.patient_name && apt.patient_name.toLowerCase().includes(term)) ||
      apt.phone_number.toLowerCase().includes(term) ||
      (apt.doctor_name && apt.doctor_name.toLowerCase().includes(term)) ||
      (apt.doctor_specialty && apt.doctor_specialty.toLowerCase().includes(term));

    const matchesStatus =
      statusFilter === 'all' || apt.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const bookedCount = appointments.filter((a) => a.status === 'Booked').length;
  const cancelledCount = appointments.filter((a) => a.status === 'Cancelled').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Search and Filter Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search reference ID, patient, phone number, or doctor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-4 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl shrink-0 text-xs font-medium">
            <button
              onClick={() => setStatusFilter('all')}
              className={`h-8 px-3.5 rounded-lg transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Records ({appointments.length})
            </button>
            <button
              onClick={() => setStatusFilter('Booked')}
              className={`h-8 px-3.5 rounded-lg transition-all ${
                statusFilter === 'Booked'
                  ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Confirmed ({bookedCount})
            </button>
            <button
              onClick={() => setStatusFilter('Cancelled')}
              className={`h-8 px-3.5 rounded-lg transition-all ${
                statusFilter === 'Cancelled'
                  ? 'bg-white text-rose-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cancelled ({cancelledCount})
            </button>
          </div>
        </div>
      </div>

      {/* Appointments Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              No appointment records found matching your filter criteria.
            </div>
          ) : (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="px-6 py-3.5">Reference ID</th>
                  <th className="px-6 py-3.5">Patient Details</th>
                  <th className="px-6 py-3.5">Doctor & Specialty</th>
                  <th className="px-6 py-3.5">Schedule</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans text-slate-700">
                {filtered.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-900 font-semibold text-xs">
                      {apt.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{apt.patient_name || 'Caller'}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{apt.phone_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">{apt.doctor_name || apt.doctor_id}</div>
                      <div className="text-xs text-teal-600 font-medium">{apt.doctor_specialty || 'General'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{apt.appointment_date}</div>
                      <div className="text-xs text-slate-500 font-mono mt-0.5">{apt.appointment_time}</div>
                    </td>
                    <td className="px-6 py-4">
                      {apt.status === 'Booked' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Confirmed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Cancelled</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {apt.status === 'Booked' ? (
                        <button
                          onClick={() => onOpenCancelModal(apt)}
                          className="h-8 px-3.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors border border-rose-200"
                        >
                          Cancel Appointment
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-slate-400">Slot Restored</span>
                      )}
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
