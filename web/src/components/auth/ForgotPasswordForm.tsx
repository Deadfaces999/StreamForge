'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { resetPassword } from '@/lib/auth/actions';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations/auth';
import { fadeIn } from '@/lib/motion-variants';

export function ForgotPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const result = await resetPassword(data.email);
      if (result.success) {
        setSuccess(true);
      } else {
        setServerError(result.error ?? 'Something went wrong');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        className="text-center space-y-3"
      >
        <div className="flex justify-center">
          <CheckCircle className="h-12 w-12 text-green-400" />
        </div>
        <p className="text-white/70 text-sm">
          Reset link sent to{' '}
          <span className="text-white font-medium">{getValues('email')}</span>
        </p>
        <p className="text-white/30 text-xs">Check your inbox and spam folder.</p>
      </motion.div>
    );
  }

  return (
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
        <label className="text-sm font-medium text-white/70">Email</label>
        <input
          {...register('email')}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={cn(
            'w-full h-11 px-4 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
            'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50',
            'transition-all duration-200',
            errors.email ? 'border-red-500/50' : 'border-white/10'
          )}
        />
        {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
      </div>

      <Button type="submit" variant="glow" size="lg" loading={isSubmitting} className="w-full">
        Send Reset Link
      </Button>
    </motion.form>
  );
}
