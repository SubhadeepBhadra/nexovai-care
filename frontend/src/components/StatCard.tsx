import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  change?: string;
  icon?: React.ReactNode;
  iconBg?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  change,
  icon,
  iconBg = 'bg-teal-50 text-teal-700'
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</span>
        {icon && (
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
            {value}
          </span>
          {change && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {change}
            </span>
          )}
        </div>
        {subtext && (
          <p className="text-xs text-slate-500 mt-1 truncate">
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
};
