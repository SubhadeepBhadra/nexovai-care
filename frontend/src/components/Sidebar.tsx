import React from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  HeartPulse,
  CheckCircle2
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab
}) => {
  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'doctors', label: 'Physicians & Doctors', icon: Users },
    { id: 'appointments', label: 'Appointments Registry', icon: Calendar }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 font-sans select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <HeartPulse className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-white tracking-tight">NexovAI</span>
              <span className="text-xs text-teal-400 font-semibold px-1.5 py-0.2 rounded bg-teal-950/60 border border-teal-800">Care</span>
            </div>
            <p className="text-[11px] text-slate-400">Clinical Management</p>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-6 px-3 flex flex-col justify-between">
        <div>
          <div className="px-3 mb-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Clinical Navigation
          </div>

          <div className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full h-10 flex items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Clinic Status */}
        <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-teal-400 font-medium mb-1">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Clinic System Online</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            SQLite database synchronized. 8 physician schedules active.
          </p>
        </div>
      </div>
    </aside>
  );
};
