import React from 'react';
import { Calendar, Star, Stethoscope, ChevronRight } from 'lucide-react';
import { Doctor } from '../types';

interface DoctorCardProps {
  doctor: Doctor;
  onViewSlots: (doctor: Doctor) => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, onViewSlots }) => {
  const availableSlotsCount = doctor.slots ? doctor.slots.filter(s => s.status === 'available').length : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-teal-200 transition-all flex flex-col justify-between h-[230px]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 font-bold text-sm shrink-0">
              {doctor.name.replace('Dr. ', '').split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 leading-snug">{doctor.name}</h3>
              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-teal-50 text-teal-700 border border-teal-100">
                {doctor.specialty}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-200/60 shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{doctor.rating.toFixed(1)}</span>
          </div>
        </div>

        <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
          {doctor.bio || doctor.qualifications}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
          <span className="font-semibold text-slate-700">${doctor.consultation_fee} / consult</span>
          <span>{doctor.consultation_duration} mins</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-emerald-600 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {availableSlotsCount} open {availableSlotsCount === 1 ? 'slot' : 'slots'}
          </span>

          <button
            onClick={() => onViewSlots(doctor)}
            className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-teal-700 text-white transition-colors flex items-center gap-1 shadow-xs"
          >
            <span>View & Book</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
