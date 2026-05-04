'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button, GlassPanel } from '@/components/ui';
import { cn } from '@/lib/cn';
import { createClient as createBrowserSupabaseClient } from '@/lib/supabase/client';
import { fadeIn } from '@/lib/motion-variants';

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.updateUser({ password: data.password });
      if (error) {
        setServerError(error.message);
      } else {
        setSuccess(true);
        setTimeout(() => router.push('/'), 2000);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GlassPanel strength="strong" className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Set new password</h2>
        <p className="text-white/50 text-sm mt-1">Choose a strong password for your account</p>
      </div>

      {success ? (
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="text-center space-y-3 py-4"
        >
          <div className="flex justify-center">
            <CheckCircle className="h-12 w-12 text-green-400" />
          </div>
          <p className="text-white/70 text-sm">Password updated! Redirecting you home…</p>
        </motion.div>
      ) : (
        <motion.form
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <AnimatePresence>
            {serverError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {serverError}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">New Password</label>
            <div className="relative">
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                className={cn(
                  'w-full h-11 px-4 pr-11 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
                  'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50 transition-all',
                  errors.password ? 'border-red-500/50' : 'border-white/10'
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">Confirm Password</label>
            <div className="relative">
              <input
                {...register('confirmPassword')}
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                className={cn(
                  'w-full h-11 px-4 pr-11 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
                  'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50 transition-all',
                  errors.confirmPassword ? 'border-red-500/50' : 'border-white/10'
                )}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button
            type="submit"
            variant="glow"
            size="lg"
            loading={isSubmitting}
            className="w-full"
          >
            Update Password
          </Button>
        </motion.form>
      )}
    </GlassPanel>
  );
}
