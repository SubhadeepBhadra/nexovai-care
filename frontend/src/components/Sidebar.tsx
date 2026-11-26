import React from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  PhoneCall,
  Activity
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
    { id: 'doctors', label: 'Doctors', icon: Users },
    { id: 'appointments', label: 'Appointments', icon: Calendar }
  ];

  return (
    <aside className="w-[240px] bg-graphite-950 text-graphite-400 flex flex-col shrink-0 border-r border-graphite-800/60 font-sans select-none">
      {/* Brand Header: 56px tall on 8px grid */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-graphite-800/60">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-graphite-850 border border-graphite-700/60 flex items-center justify-center text-graphite-200">
            <Activity className="w-3.5 h-3.5 stroke-[1.5]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-semibold text-xs tracking-tight text-graphite-100">NexovAI</span>
            <span className="text-xs text-graphite-400 font-normal">Care</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-graphite-800 text-[10px] text-graphite-400">
          <span className="w-1.5 h-1.5 rounded-full bg-telemetry-accent" />
          <span>v1.17</span>
        </div>
      </div>

      {/* Navigation List: Quiet 34px rows with 2px gaps, section labels 24px above and 8px below */}
      <div className="flex-1 py-4 px-2">
        <div>
          <div className="px-2.5 mb-2 text-[11px] text-graphite-500 font-normal">
            Operations
          </div>

          <div className="space-y-[2px]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full h-[34px] flex items-center gap-2.5 px-2.5 rounded text-xs font-normal transition-colors ${
                    isActive
                      ? 'bg-graphite-850 text-graphite-100 border border-graphite-700/50'
                      : 'text-graphite-400 hover:text-graphite-200 hover:bg-graphite-900/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 stroke-[1.5] shrink-0 ${isActive ? 'text-graphite-200' : 'text-graphite-500'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <div className="px-2.5 mb-2 text-[11px] text-graphite-500 font-normal">
            Assistant
          </div>

          <div className="space-y-[2px]">
            <button
              onClick={onOpenCall}
              className={`w-full h-[34px] flex items-center justify-between px-2.5 rounded text-xs font-normal transition-colors border ${
                isCallActive
                  ? 'bg-telemetry-dim/30 border-telemetry-accent text-telemetry-light'
                  : 'bg-graphite-900/40 border-graphite-800 text-graphite-300 hover:bg-graphite-900 hover:text-graphite-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <PhoneCall className={`w-4 h-4 stroke-[1.5] shrink-0 ${isCallActive ? 'text-telemetry-accent' : 'text-graphite-400'}`} />
                <span>Voice session</span>
              </div>
              {isCallActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-telemetry-accent" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Footer System Status */}
      <div className="p-3 border-t border-graphite-800/60 bg-graphite-950 text-xs">
        <div className="flex items-center justify-between text-[11px] text-graphite-400">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-telemetry-accent" />
            <span>Pipeline ready</span>
          </span>
          <span className="text-graphite-500 font-mono">127.0.0.1:8000</span>
        </div>
      </div>
    </aside>
  );
};
