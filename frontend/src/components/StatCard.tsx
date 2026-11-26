import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  colorVariant: 'teal' | 'blue' | 'emerald' | 'amber';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  colorVariant
}) => {
  const colorStyles = {
    teal: {
      bg: 'bg-teal-50',
      iconBg: 'bg-teal-600',
      text: 'text-teal-900',
      sub: 'text-teal-700'
    },
    blue: {
      bg: 'bg-sky-50',
      iconBg: 'bg-sky-600',
      text: 'text-sky-900',
      sub: 'text-sky-700'
    },
    emerald: {
      bg: 'bg-emerald-50',
      iconBg: 'bg-emerald-600',
      text: 'text-emerald-900',
      sub: 'text-emerald-700'
    },
    amber: {
      bg: 'bg-amber-50',
      iconBg: 'bg-amber-600',
      text: 'text-amber-900',
      sub: 'text-amber-700'
    }
  };

  const current = colorStyles[colorVariant];

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-extrabold text-navy-950 mt-1 tracking-tight">{value}</p>
          {subtext && <p className="text-xs text-slate-500 mt-1 font-medium">{subtext}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm ${current.iconBg}`}>
          <Icon className="w-6 h-6 stroke-[2]" />
        </div>
      </div>
    </div>
  );
};
