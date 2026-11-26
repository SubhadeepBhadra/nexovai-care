import React, { useState } from 'react';
import { Search, UserCheck } from 'lucide-react';
import { DoctorCard } from '../components/DoctorCard';
import { Doctor, SpecialtyCount } from '../types';

interface DoctorsProps {
  doctors: Doctor[];
  specialties: SpecialtyCount[];
  onViewSlots: (doctor: Doctor) => void;
}

export const Doctors: React.FC<DoctorsProps> = ({
  doctors,
  specialties,
  onViewSlots
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.bio && doc.bio.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesSpecialty =
      selectedSpecialty === 'all' ||
      doc.specialty.toLowerCase() === selectedSpecialty.toLowerCase();

    return matchesSearch && matchesSpecialty;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search physicians by name, specialty, or qualifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-4 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500 bg-slate-50/50"
            />
          </div>

          <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 shrink-0 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">
            <UserCheck className="w-4 h-4 text-teal-600" />
            <span>{filteredDoctors.length} of {doctors.length} Doctors Available</span>
          </div>
        </div>

        {/* Specialty Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedSpecialty('all')}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedSpecialty === 'all'
                ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            All Specialties
          </button>
          {specialties.map((s) => (
            <button
              key={s.specialty}
              onClick={() => setSelectedSpecialty(s.specialty)}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedSpecialty.toLowerCase() === s.specialty.toLowerCase()
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              {s.specialty}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center text-slate-500 text-sm">
          No physicians found matching your search. Try adjusting the specialty filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredDoctors.map((doc) => (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              onViewSlots={onViewSlots}
            />
          ))}
        </div>
      )}
    </div>
  );
};
