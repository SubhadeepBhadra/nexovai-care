import React, { useState } from 'react';
import { Search, Filter, Stethoscope, UserCheck } from 'lucide-react';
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
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by physician name, specialty, or condition..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0 font-medium">
            <UserCheck className="w-4 h-4 text-teal-600" />
            <span>Showing {filteredDoctors.length} of {doctors.length} Doctors</span>
          </div>
        </div>

        {/* Specialty Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
          <button
            onClick={() => setSelectedSpecialty('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedSpecialty === 'all'
                ? 'bg-navy-950 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            All Specialties
          </button>
          {specialties.map((s) => (
            <button
              key={s.specialty}
              onClick={() => setSelectedSpecialty(s.specialty)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedSpecialty.toLowerCase() === s.specialty.toLowerCase()
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {s.specialty}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
          <Stethoscope className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-700">No doctors matched your search criteria.</p>
          <p className="text-xs text-slate-500 mt-1">Try clearing your filters or searching for another medical specialty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
