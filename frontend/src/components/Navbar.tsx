import React from 'react';
import { PhoneCall, Sparkles, ShieldCheck } from 'lucide-react';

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
    <header className="h-20 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between shrink-0">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">{activeTabTitle}</h1>
        <p className="text-xs text-slate-500 font-medium">Healthcare appointment operations and real-time voice orchestration</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-600">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>HIPAA-Compliant Demo Environment</span>
        </div>

        <button
          onClick={onOpenCall}
          className={`flex items-center gap-2.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm ${
            isCallActive
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
              : 'bg-navy-900 hover:bg-navy-950 text-white shadow-slate-900/10'
          }`}
        >
          <PhoneCall className={`w-4 h-4 ${isCallActive ? 'animate-bounce text-white' : 'text-teal-400'}`} />
          <span>{isCallActive ? 'Return to Live Call' : 'Try Voice Assistant'}</span>
          <span className="flex items-center gap-1 text-[11px] font-normal px-1.5 py-0.5 rounded bg-white/10 text-teal-200">
            <Sparkles className="w-3 h-3" />
            AI
          </span>
        </button>
      </div>
    </header>
  );
};
