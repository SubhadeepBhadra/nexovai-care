import React from 'react';
import { Star, Clock, Calendar, CheckCircle2, ChevronRight } from 'lucide-react';
import { Doctor } from '../types';

interface DoctorCardProps {
  doctor: Doctor;
  onViewSlots: (doctor: Doctor) => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, onViewSlots }) => {
  const getInitials = (name: string) => {
    return name
      .replace('Dr. ', '')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2);
  };

  const availableSlotsCount = doctor.slots ? doctor.slots.filter(s => s.status === 'available').length : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-navy-900 to-slate-800 text-teal-300 flex items-center justify-center font-bold text-base shadow-sm">
              {getInitials(doctor.name)}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base leading-snug">{doctor.name}</h3>
              <p className="text-xs font-semibold text-teal-700">{doctor.specialty}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{doctor.rating.toFixed(1)}</span>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-3 line-clamp-2 leading-relaxed font-normal">
          {doctor.bio || doctor.qualifications}
        </p>

        <div className="grid grid-cols-2 gap-2 mt-4 py-3 border-y border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{doctor.consultation_duration} mins</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-900">${doctor.consultation_fee}</span>
            <span className="text-slate-400">/ consult</span>
          </div>
          <div className="col-span-2 flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
            <span className="font-medium text-slate-700">Degrees:</span> {doctor.qualifications}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-emerald-800 font-semibold">{availableSlotsCount} slots available</span>
        </div>

        <button
          onClick={() => onViewSlots(doctor)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold transition-colors border border-teal-200"
        >
          <span>View Slots</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
