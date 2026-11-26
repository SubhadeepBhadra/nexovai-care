import React, { useState } from 'react';
import { Search } from 'lucide-react';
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
    <div className="space-y-4 max-w-[1440px] mx-auto font-sans">
      {/* Search and Filter Tabs */}
      <div className="bg-white rounded-lg border border-graphite-200/80 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-graphite-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search reference ID, patient, phone (+1-555-...), or physician..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-graphite-200 focus:outline-none focus:border-graphite-400 bg-graphite-50/50"
            />
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-graphite-100 rounded-md shrink-0 text-xs font-mono">
            <button
              onClick={() => setStatusFilter('all')}
              className={`h-7 px-3 rounded transition-colors ${
                statusFilter === 'all'
                  ? 'bg-white text-graphite-900 shadow-2xs font-medium'
                  : 'text-graphite-600 hover:text-graphite-900'
              }`}
            >
              All ({appointments.length})
            </button>
            <button
              onClick={() => setStatusFilter('Booked')}
              className={`h-7 px-3 rounded transition-colors ${
                statusFilter === 'Booked'
                  ? 'bg-white text-graphite-900 shadow-2xs font-medium'
                  : 'text-graphite-600 hover:text-graphite-900'
              }`}
            >
              Confirmed ({bookedCount})
            </button>
            <button
              onClick={() => setStatusFilter('Cancelled')}
              className={`h-7 px-3 rounded transition-colors ${
                statusFilter === 'Cancelled'
                  ? 'bg-white text-graphite-900 shadow-2xs font-medium'
                  : 'text-graphite-600 hover:text-graphite-900'
              }`}
            >
              Cancelled ({cancelledCount})
            </button>
          </div>
        </div>
      </div>

      {/* Appointments Data Table */}
      <div className="bg-white rounded-lg border border-graphite-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-14 text-center text-graphite-400 font-mono text-xs">
              No appointment records matching filter.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-graphite-50/80 border-b border-graphite-200 text-graphite-500 font-mono text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-medium">Ref</th>
                  <th className="px-5 py-3 font-medium">Patient phone</th>
                  <th className="px-5 py-3 font-medium">Physician</th>
                  <th className="px-5 py-3 font-medium">Date & time</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-graphite-100 font-sans">
                {filtered.map((apt) => (
                  <tr key={apt.id} className="hover:bg-graphite-50/60 transition-colors">
                    <td className="px-5 py-3 font-mono text-graphite-900 text-xs font-medium">
                      {apt.id}
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-medium text-graphite-800">{apt.patient_name || 'Caller'}</span>
                      <span className="block font-mono text-graphite-400 text-[11px]">{apt.phone_number}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-graphite-800">{apt.doctor_name || apt.doctor_id}</span>
                      <span className="block text-graphite-400 text-[11px]">{apt.doctor_specialty || 'General'}</span>
                    </td>
                    <td className="px-5 py-3 font-mono text-graphite-700 text-xs">
                      {apt.appointment_date} {apt.appointment_time}
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px]">
                      {apt.status === 'Booked' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-graphite-100 text-graphite-800 border border-graphite-200">
                          Confirmed
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-graphite-50 text-graphite-400 border border-graphite-150">
                          Cancelled
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {apt.status === 'Booked' ? (
                        <button
                          onClick={() => onOpenCancelModal(apt)}
                          className="h-7 px-2.5 rounded bg-graphite-100 hover:bg-rose-50 hover:text-rose-700 text-graphite-700 text-xs font-medium transition-colors border border-graphite-200/80"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-graphite-400">Restored</span>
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
