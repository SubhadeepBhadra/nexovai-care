import React from 'react';
import { X, Calendar, Clock, Star } from 'lucide-react';
import { Doctor, Slot } from '../types';

interface SlotModalProps {
  doctor: Doctor | null;
  onClose: () => void;
}

export const SlotModal: React.FC<SlotModalProps> = ({ doctor, onClose }) => {
  if (!doctor) return null;

  const slots = doctor.slots || [];
  const availableSlots = slots.filter((s) => s.status === 'available');

  const slotsByDate: { [date: string]: Slot[] } = {};
  availableSlots.forEach((slot) => {
    if (!slotsByDate[slot.date]) slotsByDate[slot.date] = [];
    slotsByDate[slot.date].push(slot);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 font-sans select-none">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400 font-bold text-sm">
              {doctor.name.replace('Dr. ', '').split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h3 className="font-bold text-sm text-white tracking-tight">{doctor.name}</h3>
              <p className="text-xs text-teal-300 mt-0.5">{doctor.specialty} • ${doctor.consultation_fee} per consult</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Doctor bio strip */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 flex items-center justify-between">
          <span className="font-medium text-slate-700">{doctor.experience_years} Years Experience</span>
          <span>{doctor.languages}</span>
          <span className="text-emerald-700 font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
            {availableSlots.length} Open Slots
          </span>
        </div>

        {/* Slots Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {Object.keys(slotsByDate).length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              No open slots available for this physician at the moment.
            </div>
          ) : (
            Object.entries(slotsByDate).map(([date, dateSlots]) => (
              <div key={date} className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-800">
                  <Calendar className="w-4 h-4 text-teal-600" />
                  <span>{date}</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {dateSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-center text-xs font-semibold text-slate-800 shadow-xs hover:border-teal-400 hover:text-teal-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{slot.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500">Live consultation slots across clinic calendar</span>
          <button
            onClick={onClose}
            className="h-9 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
