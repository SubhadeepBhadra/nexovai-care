import React from 'react';
import { PhoneCall, CalendarCheck } from 'lucide-react';

interface NavbarProps {
  onOpenCall: () => void;
  isCallActive: boolean;
  activeTabTitle: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCall,
  isCallActive,
  activeTabTitle
}) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between shrink-0 select-none shadow-xs">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-bold text-slate-800 tracking-tight">{activeTabTitle}</h1>
        <span className="text-slate-300">|</span>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <CalendarCheck className="w-4 h-4 text-teal-600" />
          <span>NexovAI Care Medical Center</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Clinic Appointments Live</span>
        </div>

        <button
          onClick={onOpenCall}
          className={`h-9 px-4 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 shadow-sm ${
            isCallActive
              ? 'bg-teal-700 text-white hover:bg-teal-800 ring-2 ring-teal-500 ring-offset-2'
              : 'bg-teal-600 hover:bg-teal-700 text-white'
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>{isCallActive ? 'Return to Voice Call' : 'Book with AI Assistant'}</span>
        </button>
      </div>
    </header>
  );
};
