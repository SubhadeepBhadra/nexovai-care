import React, { useState } from 'react';
import { Search } from 'lucide-react';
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
    <div className="space-y-4 max-w-[1440px] mx-auto font-sans">
      {/* Search and Filters Bar */}
      <div className="bg-white rounded-lg border border-graphite-200/80 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-graphite-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter by name, specialty, or condition..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-graphite-200 focus:outline-none focus:border-graphite-400 bg-graphite-50/50"
            />
          </div>

          <div className="text-xs font-mono text-graphite-500 shrink-0">
            {filteredDoctors.length} of {doctors.length} physicians
          </div>
        </div>

        {/* Specialty Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedSpecialty('all')}
            className={`h-7 px-2.5 rounded text-xs font-medium whitespace-nowrap transition-colors border ${
              selectedSpecialty === 'all'
                ? 'bg-graphite-900 text-white border-transparent'
                : 'bg-graphite-100 hover:bg-graphite-200 text-graphite-600 border-graphite-200/60'
            }`}
          >
            All departments
          </button>
          {specialties.map((s) => (
            <button
              key={s.specialty}
              onClick={() => setSelectedSpecialty(s.specialty)}
              className={`h-7 px-2.5 rounded text-xs font-medium whitespace-nowrap transition-colors border ${
                selectedSpecialty.toLowerCase() === s.specialty.toLowerCase()
                  ? 'bg-graphite-900 text-white border-transparent'
                  : 'bg-graphite-100 hover:bg-graphite-200 text-graphite-600 border-graphite-200/60'
              }`}
            >
              {s.specialty}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-lg border border-graphite-200/80 p-12 text-center text-graphite-400 font-mono text-xs">
          No matching physicians found in registry.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
