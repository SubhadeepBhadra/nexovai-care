import React, { useState } from 'react';
import { Search, CalendarX, CheckCircle, Clock, XCircle, Phone } from 'lucide-react';
import { Appointment } from '../types';

interface AppointmentsProps {
  appointments: Appointment[];
  onOpenCancelModal: (appointment: Appointment) => void;
  onRefresh: () => void;
}

export const Appointments: React.FC<AppointmentsProps> = ({
  appointments,
  onOpenCancelModal,
  onRefresh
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
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Search and Filter Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by ID, patient name, phone (+1-555-...), or physician..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl shrink-0 text-xs font-semibold">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({appointments.length})
            </button>
            <button
              onClick={() => setStatusFilter('Booked')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === 'Booked'
                  ? 'bg-white text-emerald-800 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Confirmed ({bookedCount})
            </button>
            <button
              onClick={() => setStatusFilter('Cancelled')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === 'Cancelled'
                  ? 'bg-white text-rose-800 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cancelled ({cancelledCount})
            </button>
          </div>
        </div>
      </div>

      {/* Appointments Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              <CalendarX className="w-12 h-12 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No appointments found matching your query.</p>
              <p className="text-xs text-slate-400 mt-1">Try clearing filters or search terms.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-3.5">Reference ID</th>
                  <th className="px-6 py-3.5">Patient Details</th>
                  <th className="px-6 py-3.5">Assigned Physician</th>
                  <th className="px-6 py-3.5">Date & Time</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">
                      {apt.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{apt.patient_name || 'Caller'}</div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{apt.phone_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">{apt.doctor_name || apt.doctor_id}</div>
                      <div className="text-[11px] text-teal-700 font-medium">{apt.doctor_specialty || 'General'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{apt.appointment_date}</div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span>{apt.appointment_time}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {apt.status === 'Booked' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" />
                          <span>Confirmed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <XCircle className="w-3 h-3" />
                          <span>Cancelled</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {apt.status === 'Booked' ? (
                        <button
                          onClick={() => onOpenCancelModal(apt)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors border border-rose-200/80"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Slot Restored</span>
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
