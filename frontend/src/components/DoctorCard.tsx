import React from 'react';
import { ChevronRight, Star } from 'lucide-react';
import { Doctor } from '../types';

interface DoctorCardProps {
  doctor: Doctor;
  onViewSlots: (doctor: Doctor) => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, onViewSlots }) => {
  const availableSlotsCount = doctor.slots ? doctor.slots.filter(s => s.status === 'available').length : 0;

  return (
    <div className="bg-white rounded-lg border border-graphite-200/80 p-4 shadow-2xs hover:border-graphite-300 transition-colors flex flex-col justify-between h-[210px] font-sans">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-sm text-graphite-900 leading-snug">{doctor.name}</h3>
            <p className="text-xs text-graphite-500 font-normal mt-0.5">{doctor.specialty}</p>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-graphite-600 px-1.5 py-0.5 rounded bg-graphite-100 border border-graphite-200 shrink-0">
            <Star className="w-3 h-3 text-graphite-500 stroke-[1.5]" />
            <span>{doctor.rating.toFixed(1)}</span>
          </span>
        </div>

        <p className="text-xs text-graphite-500 mt-2 line-clamp-2 leading-relaxed">
          {doctor.bio || doctor.qualifications}
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between py-2 border-t border-graphite-100 text-[11px] font-mono text-graphite-600">
          <span>${doctor.consultation_fee} per consult</span>
          <span>{doctor.consultation_duration}m duration</span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-mono text-graphite-500">
            {availableSlotsCount} open {availableSlotsCount === 1 ? 'slot' : 'slots'}
          </span>

          <button
            onClick={() => onViewSlots(doctor)}
            className="h-7 px-2.5 rounded text-xs font-medium bg-graphite-100 hover:bg-graphite-200 text-graphite-800 transition-colors border border-graphite-200/80 flex items-center gap-1"
          >
            <span>View slots</span>
            <ChevronRight className="w-3 h-3 stroke-[1.5]" />
          </button>
        </div>
      </div>
    </div>
  );
};
