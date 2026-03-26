import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: 'emerald' | 'red' | 'amber' | 'blue' | 'purple';
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  description?: string;
}

const colorClasses = {
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  red: 'bg-red-50 text-red-600 border-red-200',
  amber: 'bg-amber-50 text-amber-600 border-amber-200',
  blue: 'bg-blue-50 text-blue-600 border-blue-200',
  purple: 'bg-purple-50 text-purple-600 border-purple-200',
};

const iconBgClasses = {
  emerald: 'bg-emerald-100',
  red: 'bg-red-100',
  amber: 'bg-amber-100',
  blue: 'bg-blue-100',
  purple: 'bg-purple-100',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  trend,
  description,
}) => {
  return (
    <div className={`rounded-lg border ${colorClasses[color]} p-6 shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {description && <p className="text-xs text-gray-600 mt-2">{description}</p>}
          {trend && (
            <p className={`text-xs font-medium mt-2 ${trend.direction === 'up' ? 'text-red-600' : 'text-emerald-600'}`}>
              {trend.direction === 'up' ? '↑' : '↓'} {trend.value}% từ tháng trước
            </p>
          )}
        </div>
        <div className={`${iconBgClasses[color]} p-3 rounded-lg`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
