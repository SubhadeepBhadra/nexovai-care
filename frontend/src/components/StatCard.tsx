import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  change?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  change
}) => {
  return (
    <div className="bg-white rounded-lg border border-graphite-200/80 p-4 flex flex-col justify-between h-24 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono text-graphite-500 uppercase tracking-wider">{label}</span>
        {change && (
          <span className="text-[10px] font-mono text-graphite-500">
            {change}
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between mt-1">
        <span className="text-2xl font-semibold font-mono tracking-tight text-graphite-900">
          {value}
        </span>
        {subtext && (
          <span className="text-[11px] text-graphite-500 truncate max-w-[120px]">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
};
