import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: number; label: string };
  color?: 'purple' | 'blue' | 'pink' | 'teal';
  className?: string;
}

const colorMap = {
  purple: {
    bg: 'bg-electric-purple/10',
    icon: 'text-electric-purple',
    border: 'border-electric-purple/20',
  },
  blue: {
    bg: 'bg-neon-blue/10',
    icon: 'text-neon-blue',
    border: 'border-neon-blue/20',
  },
  pink: {
    bg: 'bg-plasma-pink/10',
    icon: 'text-plasma-pink',
    border: 'border-plasma-pink/20',
  },
  teal: {
    bg: 'bg-[#00FFB3]/10',
    icon: 'text-[#00FFB3]',
    border: 'border-[#00FFB3]/20',
  },
};

export function AnalyticsCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = 'purple',
  className,
}: AnalyticsCardProps) {
  const colors = colorMap[color];
  return (
    <div className={cn('glass rounded-2xl p-5 border', colors.border, className)}>
      <div className="flex items-start justify-between mb-4">
        <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', colors.bg)}>
          <div className={colors.icon}>{icon}</div>
        </div>
        {trend && (
          <span
            className={cn(
              'text-xs font-medium px-2 py-1 rounded-lg',
              trend.value >= 0
                ? 'text-green-400 bg-green-400/10'
                : 'text-red-400 bg-red-400/10'
            )}
          >
            {trend.value >= 0 ? '+' : ''}
            {trend.value}% {trend.label}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm font-medium text-white/60 mt-0.5">{title}</p>
      {subtitle && <p className="text-xs text-white/30 mt-1">{subtitle}</p>}
    </div>
  );
}
