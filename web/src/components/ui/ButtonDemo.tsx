'use client';

import { Button } from './Button';
import { GlassPanel } from './GlassPanel';
import { Play, Plus, ArrowRight, Tv } from 'lucide-react';

export function ButtonDemo() {
  return (
    <GlassPanel className="p-6 max-w-2xl mx-auto">
      <h2 className="text-lg font-semibold text-white/80 mb-4">Buttons</h2>
      <div className="space-y-4">
        <div className="flex gap-3 flex-wrap">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="glow" leftIcon={<Play className="h-4 w-4" />}>Glow</Button>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button variant="glow-blue" leftIcon={<Tv className="h-4 w-4" />}>Watch Now</Button>
          <Button variant="glow-pink" rightIcon={<ArrowRight className="h-4 w-4" />}>Join Party</Button>
          <Button variant="primary" loading>Loading</Button>
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-3 w-3" />}>Small</Button>
          <Button variant="primary" size="lg">Large</Button>
        </div>
      </div>
    </GlassPanel>
  );
}
