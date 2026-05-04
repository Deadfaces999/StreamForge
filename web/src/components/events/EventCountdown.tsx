'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/cn';

interface EventCountdownProps {
  scheduledAt: string;
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(scheduledAt: string): TimeLeft {
  const diff = Math.max(0, new Date(scheduledAt).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
  };
}

export function EventCountdown({ scheduledAt, className }: EventCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(scheduledAt));

  // Derived: event is expired when all units are zero
  const isExpired =
    timeLeft.days === 0 &&
    timeLeft.hours === 0 &&
    timeLeft.minutes === 0 &&
    timeLeft.seconds === 0;

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(scheduledAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [scheduledAt]);

  if (isExpired) return null;

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds },
  ];

  return (
    <div
      className={cn('flex items-center gap-3', className)}
      role="timer"
      aria-label={`Event starts in ${timeLeft.days} days, ${timeLeft.hours} hours, ${timeLeft.minutes} minutes, and ${timeLeft.seconds} seconds`}
      aria-live="off"
    >
      {units.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center">
          <div className="glass rounded-xl px-3 py-2 min-w-[52px] text-center">
            <span className="text-2xl font-black text-white tabular-nums">
              {value.toString().padStart(2, '0')}
            </span>
          </div>
          <span className="text-[10px] text-white/40 mt-1 uppercase tracking-wider">{label}</span>
        </div>
      ))}
    </div>
  );
}
