import React from 'react';
import { PhoneCall } from 'lucide-react';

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
    <header className="h-14 bg-white border-b border-graphite-200/80 px-6 flex items-center justify-between shrink-0 select-none">
      <div className="flex items-center gap-3">
        <h1 className="text-sm font-semibold text-graphite-900 tracking-tight">{activeTabTitle}</h1>
        <span className="text-graphite-300">/</span>
        <span className="text-xs text-graphite-500 font-mono">SQLite clinical records</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onOpenCall}
          className={`h-8 px-3 rounded-md text-xs font-medium transition-colors flex items-center gap-2 border ${
            isCallActive
              ? 'bg-telemetry-dim text-white border-telemetry-accent'
              : 'bg-graphite-900 hover:bg-graphite-800 text-white border-transparent'
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>{isCallActive ? 'Return to call' : 'Start voice call'}</span>
        </button>
      </div>
    </header>
  );
};
