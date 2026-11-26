import React from 'react';
import { X, Calendar, Clock, DollarSign, CheckCircle2, User } from 'lucide-react';
import { Doctor, Slot } from '../types';

interface SlotModalProps {
  doctor: Doctor | null;
  onClose: () => void;
  onOpenCall: () => void;
}

export const SlotModal: React.FC<SlotModalProps> = ({ doctor, onClose, onOpenCall }) => {
  if (!doctor) return null;

  const slots = doctor.slots || [];
  const availableSlots = slots.filter((s) => s.status === 'available');

  // Group slots by date
  const slotsByDate: { [date: string]: Slot[] } = {};
  availableSlots.forEach((slot) => {
    if (!slotsByDate[slot.date]) slotsByDate[slot.date] = [];
    slotsByDate[slot.date].push(slot);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-5 bg-navy-950 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600/30 border border-teal-500/40 flex items-center justify-center text-teal-300 font-bold">
              {doctor.name.replace('Dr. ', '').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-base text-white">{doctor.name}</h3>
              <p className="text-xs text-teal-300 font-medium">{doctor.specialty} • ${doctor.consultation_fee} per visit</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Doctor bio strip */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900">Experience:</span> {doctor.experience_years} years
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900">Languages:</span> {doctor.languages}
          </div>
          <div className="flex items-center gap-1 text-emerald-700 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{availableSlots.length} Open Slots</span>
          </div>
        </div>

        {/* Slots Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {Object.keys(slotsByDate).length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Calendar className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No open slots available for this doctor.</p>
              <p className="text-xs text-slate-400 mt-1">Please check other doctors or ask the voice assistant.</p>
            </div>
          ) : (
            Object.entries(slotsByDate).map(([date, dateSlots]) => (
              <div key={date} className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-teal-600" />
                  <span className="font-bold text-xs text-slate-800 tracking-wide uppercase">{date}</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {dateSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-center text-xs font-semibold text-slate-800 shadow-2xs hover:border-teal-500 hover:text-teal-700 transition-colors"
                    >
                      {slot.time}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Voice Assistant CTA */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <p className="text-xs text-slate-500 font-medium">
            To reserve any of these slots, simply call the AI assistant.
          </p>
          <button
            onClick={() => {
              onClose();
              onOpenCall();
            }}
            className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-sm shadow-teal-700/20"
          >
            Book via Voice Call
          </button>
        </div>
      </div>
    </div>
  );
};
