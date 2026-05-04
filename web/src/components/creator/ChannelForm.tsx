'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Button, GlassPanel } from '@/components/ui';
import { cn } from '@/lib/cn';
import { fadeIn } from '@/lib/motion-variants';
import type { Channel, ChannelCategory } from '@/types/database';

const CATEGORIES: ChannelCategory[] = [
  'film',
  'tv',
  'anime',
  'documentary',
  'gaming',
  'sports',
  'music',
  'comedy',
  'news',
  'education',
  'lifestyle',
  'other',
];

const channelSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .max(40)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().max(500).optional(),
  tagline: z.string().max(120).optional(),
  category: z.enum([
    'film',
    'tv',
    'anime',
    'documentary',
    'gaming',
    'sports',
    'music',
    'comedy',
    'news',
    'education',
    'lifestyle',
    'other',
  ]),
  tags: z.string().optional(),
  monthly_price_cents: z.number().min(0).optional(),
});

type ChannelFormData = z.infer<typeof channelSchema>;

interface ChannelFormProps {
  channel?: Channel;
  onSubmit: (
    data: Omit<ChannelFormData, 'tags'> & { tags: string[] }
  ) => Promise<{ success: boolean; error?: string }>;
  submitLabel?: string;
}

export function ChannelForm({
  channel,
  onSubmit,
  submitLabel = 'Save Channel',
}: ChannelFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ChannelFormData>({
    resolver: zodResolver(channelSchema),
    defaultValues: {
      name: channel?.name ?? '',
      slug: channel?.slug ?? '',
      description: channel?.description ?? '',
      tagline: channel?.tagline ?? '',
      category: channel?.category ?? 'other',
      tags: channel?.tags.join(', ') ?? '',
      monthly_price_cents: channel?.monthly_price_cents ?? undefined,
    },
  });

  // Auto-generate slug from name when creating a new channel
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!channel) {
      const slug = e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      setValue('slug', slug);
    }
  };

  const handleFormSubmit = async (data: ChannelFormData) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const tags = data.tags
        ? data.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
      const result = await onSubmit({ ...data, tags });
      if (result.success) {
        router.push('/creator/channels');
        router.refresh();
      } else {
        setServerError(result.error ?? 'Something went wrong');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    cn(
      'w-full h-11 px-4 rounded-xl bg-white/5 border text-white placeholder:text-white/20 text-sm',
      'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50 transition-all',
      hasError ? 'border-red-500/50' : 'border-white/10'
    );

  return (
    <motion.form
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-6"
    >
      {serverError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {serverError}
        </div>
      )}

      <GlassPanel className="p-6 space-y-5">
        <h3 className="font-semibold text-white">Basic Info</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">Channel Name *</label>
            <input
              {...register('name', { onChange: handleNameChange })}
              type="text"
              placeholder="My Awesome Channel"
              className={inputClass(!!errors.name)}
            />
            {errors.name && (
              <p className="text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">URL Slug *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-xs pointer-events-none">
                /channels/
              </span>
              <input
                {...register('slug')}
                type="text"
                placeholder="my-channel"
                className={cn(inputClass(!!errors.slug), 'pl-[80px]')}
                readOnly={!!channel}
              />
            </div>
            {errors.slug && (
              <p className="text-xs text-red-400">{errors.slug.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-white/70">Tagline</label>
          <input
            {...register('tagline')}
            type="text"
            placeholder="A short catchy description"
            className={inputClass(!!errors.tagline)}
          />
          {errors.tagline && (
            <p className="text-xs text-red-400">{errors.tagline.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-white/70">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Tell viewers what your channel is about..."
            className={cn(inputClass(!!errors.description), 'h-auto py-3 resize-none')}
          />
          {errors.description && (
            <p className="text-xs text-red-400">{errors.description.message}</p>
          )}
        </div>
      </GlassPanel>

      <GlassPanel className="p-6 space-y-5">
        <h3 className="font-semibold text-white">Category &amp; Tags</h3>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-white/70">Category *</label>
          <select
            {...register('category')}
            className={cn(inputClass(!!errors.category), 'cursor-pointer')}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-midnight">
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-white/70">
            Tags{' '}
            <span className="text-white/30">(comma-separated)</span>
          </label>
          <input
            {...register('tags')}
            type="text"
            placeholder="gaming, fps, competitive"
            className={inputClass(false)}
          />
        </div>
      </GlassPanel>

      <GlassPanel className="p-6 space-y-5">
        <h3 className="font-semibold text-white">Monetization</h3>
        <p className="text-sm text-white/40">
          Set a monthly subscription price. Leave empty for a free channel.
        </p>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-white/70">Monthly Price (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm pointer-events-none">
              $
            </span>
            <input
              {...register('monthly_price_cents', {
                setValueAs: (v: string) =>
                  v ? Math.round(parseFloat(v) * 100) : undefined,
              })}
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00 (free)"
              className={cn(inputClass(false), 'pl-7')}
            />
          </div>
          <p className="text-xs text-white/30">
            Creator Channel plan: $100/month platform fee applies
          </p>
        </div>
      </GlassPanel>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="glow"
          size="lg"
          loading={isSubmitting}
          className="flex-1"
        >
          {submitLabel}
        </Button>
      </div>
    </motion.form>
  );
}
