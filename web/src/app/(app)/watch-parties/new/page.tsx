'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { PageTransition } from '@/components/shell/PageTransition';
import { Button, GlassPanel } from '@/components/ui';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { cn } from '@/lib/cn';
import { fadeIn } from '@/lib/motion-variants';
import { useAuthStore } from '@/lib/stores/auth.store';

const partySchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(80),
  content_url: z.string().url('Please enter a valid URL'),
  content_title: z.string().min(1, 'Content title is required').max(100),
  description: z.string().max(300).optional(),
  is_public: z.boolean(),
  max_participants: z.number().min(2).max(500).optional(),
});

type PartyFormData = z.infer<typeof partySchema>;

function NewPartyForm() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PartyFormData>({
    resolver: zodResolver(partySchema),
    defaultValues: { is_public: true },
  });

  const inputClass = (hasError: boolean) =>
    cn(
      'w-full h-11 px-4 rounded-xl bg-white/5 border text-white placeholder:text-white/20 text-sm',
      'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50 transition-all',
      hasError ? 'border-red-500/50' : 'border-white/10'
    );

  const onSubmit = async (data: PartyFormData) => {
    if (!user) return;
    setIsSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch('/api/watch-parties/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          content_url: data.content_url,
          content_title: data.content_title,
          description: data.description,
          is_public: data.is_public,
          max_participants: data.max_participants,
        }),
      });

      const result = await res.json() as { id?: string; error?: string };

      if (!res.ok || !result.id) {
        setServerError(result.error ?? 'Failed to create party');
        return;
      }

      router.push(`/watch-parties/${result.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.form
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 max-w-2xl"
    >
      {serverError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {serverError}
        </div>
      )}

      <GlassPanel className="p-6 space-y-5">
        <h3 className="font-semibold text-white">Party Details</h3>

        <div className="space-y-1.5">
          <label htmlFor="party-title" className="text-sm font-medium text-white/70">Party Title *</label>
          <input
            {...register('title')}
            id="party-title"
            type="text"
            placeholder="Movie Night with Friends"
            className={inputClass(!!errors.title)}
          />
          {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="content-url" className="text-sm font-medium text-white/70">Content URL *</label>
          <input
            {...register('content_url')}
            id="content-url"
            type="url"
            placeholder="https://youtube.com/watch?v=..."
            className={inputClass(!!errors.content_url)}
          />
          {errors.content_url && (
            <p className="text-xs text-red-400">{errors.content_url.message}</p>
          )}
          <p className="text-xs text-white/30">
            YouTube and Vimeo links will be embedded automatically
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="content-title" className="text-sm font-medium text-white/70">Content Title *</label>
          <input
            {...register('content_title')}
            id="content-title"
            type="text"
            placeholder="The Dark Knight (2008)"
            className={inputClass(!!errors.content_title)}
          />
          {errors.content_title && (
            <p className="text-xs text-red-400">{errors.content_title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="party-description" className="text-sm font-medium text-white/70">Description</label>
          <textarea
            {...register('description')}
            id="party-description"
            rows={2}
            placeholder="Tell people what you're watching..."
            className={cn(inputClass(false), 'h-auto py-3 resize-none')}
          />
        </div>
      </GlassPanel>

      <GlassPanel className="p-6 space-y-5">
        <h3 className="font-semibold text-white">Settings</h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white">Public Party</p>
            <p className="text-xs text-white/40">Anyone can discover and join</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              {...register('is_public')}
              type="checkbox"
              className="sr-only peer"
              defaultChecked
            />
            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-electric-purple" />
          </label>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="max-participants" className="text-sm font-medium text-white/70">
            Max Participants <span className="text-white/30">(optional)</span>
          </label>
          <input
            {...register('max_participants', {
              setValueAs: (v: string) => (v ? parseInt(v) : undefined),
            })}
            id="max-participants"
            type="number"
            min="2"
            max="500"
            placeholder="Unlimited"
            className={inputClass(!!errors.max_participants)}
          />
        </div>
      </GlassPanel>

      <div className="flex gap-3">
        <Button type="button" variant="ghost" size="lg" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" variant="glow" size="lg" loading={isSubmitting} className="flex-1">
          Start Watch Party
        </Button>
      </div>
    </motion.form>
  );
}

export default function NewWatchPartyPage() {
  return (
    <AuthGuard redirectTo="/auth/login">
      <PageTransition>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Start a Watch Party</h1>
            <p className="text-white/40 mt-1">Watch together with friends in real time</p>
          </div>
          <NewPartyForm />
        </div>
      </PageTransition>
    </AuthGuard>
  );
}
