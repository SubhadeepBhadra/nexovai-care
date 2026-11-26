import React from 'react';
import {
  LayoutDashboard,
  UserRoundPlus,
  CalendarCheck2,
  PhoneCall,
  Activity,
  HeartPulse,
  Headphones
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenCall: () => void;
  isCallActive: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenCall,
  isCallActive
}) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'doctors', label: 'Doctor Directory', icon: UserRoundPlus },
    { id: 'appointments', label: 'Appointments', icon: CalendarCheck2 }
  ];

  return (
    <aside className="w-64 bg-navy-950 text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
      {/* Brand Header */}
      <div className="h-20 px-6 flex items-center gap-3 border-b border-slate-800/80 bg-navy-950">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-teal-900/30">
          <HeartPulse className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-lg tracking-tight text-white">NexovAI</span>
            <span className="text-teal-400 font-semibold text-sm px-1.5 py-0.5 rounded bg-teal-950/80 border border-teal-800/50">Care</span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Clinical Voice Concierge</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-6 px-4 space-y-1.5">
        <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Clinical Management
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-6 px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          AI Voice Assistant
        </div>

        <button
          onClick={onOpenCall}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            isCallActive
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse'
              : 'text-slate-300 hover:bg-slate-900/80 hover:text-white border border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <PhoneCall className={`w-4 h-4 ${isCallActive ? 'text-emerald-400 animate-bounce' : 'text-teal-400'}`} />
            <span>Assistant Call</span>
          </div>
          {isCallActive && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          )}
        </button>
      </div>

      {/* Footer System Status */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-teal-950 flex items-center justify-center text-teal-400 shrink-0">
            <Activity className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <p className="text-xs font-semibold text-slate-200 truncate">Pipecat 1.17 Active</p>
            </div>
            <p className="text-[10px] text-slate-400 truncate">Gemini + ElevenLabs</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
