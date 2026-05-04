import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({ title, subtitle, href, action, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-end justify-between mb-4', className)}>
      <div>
        <h2 className="text-xl font-bold text-white">{title}</h2>
        {subtitle && <p className="text-sm text-white/40 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {action}
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1 text-sm text-electric-purple hover:text-white transition-colors font-medium"
          >
            See all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
