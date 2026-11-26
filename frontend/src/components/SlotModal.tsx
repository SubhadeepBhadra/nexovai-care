import React from 'react';
import { X, Calendar } from 'lucide-react';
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

  const slotsByDate: { [date: string]: Slot[] } = {};
  availableSlots.forEach((slot) => {
    if (!slotsByDate[slot.date]) slotsByDate[slot.date] = [];
    slotsByDate[slot.date].push(slot);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-graphite-950/60 backdrop-blur-xs p-4 font-sans select-none">
      <div className="bg-white rounded-xl max-w-lg w-full border border-graphite-200 shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="h-14 px-4 bg-graphite-950 text-white flex items-center justify-between shrink-0 border-b border-graphite-800">
          <div>
            <h3 className="font-semibold text-xs tracking-tight text-white">{doctor.name}</h3>
            <p className="text-[11px] font-mono text-graphite-400 mt-0.5">{doctor.specialty} • ${doctor.consultation_fee} / consult</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded bg-graphite-850 hover:bg-graphite-800 text-graphite-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5 stroke-[1.5]" />
          </button>
        </div>

        {/* Doctor bio strip */}
        <div className="px-4 py-2.5 bg-graphite-50 border-b border-graphite-200 text-xs text-graphite-600 flex items-center justify-between font-mono">
          <span>{doctor.experience_years}y exp</span>
          <span>{doctor.languages}</span>
          <span className="text-graphite-900 font-semibold">{availableSlots.length} open slots</span>
        </div>

        {/* Slots Content */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {Object.keys(slotsByDate).length === 0 ? (
            <div className="text-center py-10 text-graphite-400 text-xs font-mono">
              No open slots available for this physician.
            </div>
          ) : (
            Object.entries(slotsByDate).map(([date, dateSlots]) => (
              <div key={date} className="bg-graphite-50/70 border border-graphite-200/80 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-2 font-mono text-[11px] font-semibold text-graphite-800">
                  <Calendar className="w-3.5 h-3.5 text-graphite-500 stroke-[1.5]" />
                  <span>{date}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {dateSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="px-2 py-1.5 rounded bg-white border border-graphite-200 text-center font-mono text-xs text-graphite-800 shadow-2xs hover:border-graphite-400 transition-colors"
                    >
                      {slot.time}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-graphite-50 border-t border-graphite-200 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-graphite-500">Book through conversational assistant</span>
          <button
            onClick={() => {
              onClose();
              onOpenCall();
            }}
            className="h-8 px-3.5 rounded bg-graphite-900 hover:bg-graphite-800 text-white text-xs font-medium transition-colors"
          >
            Open dialer
          </button>
        </div>
      </div>
    </div>
  );
};
