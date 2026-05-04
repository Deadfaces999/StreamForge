'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { signInWithEmail } from '@/lib/auth/actions';
import { loginSchema, type LoginFormData } from '@/lib/validations/auth';
import { fadeIn } from '@/lib/motion-variants';

interface LoginFormProps {
  next?: string;
}

export function LoginForm({ next }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const formData = new FormData();
      formData.set('email', data.email);
      formData.set('password', data.password);
      const result = await signInWithEmail(formData);
      if (result.success) {
        router.push(next ?? result.redirectTo ?? '/');
        router.refresh();
      } else if (result.error) {
        setServerError(result.error);
      }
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
      className="space-y-4"
    >
      {/* Server error */}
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

      {/* Email */}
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

      {/* Password */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-white/70">Password</label>
          <Link
            href="/auth/forgot-password"
            className="text-xs text-white/40 hover:text-electric-purple transition-colors"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            className={cn(
              'w-full h-11 px-4 pr-11 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
              'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50',
              'transition-all duration-200',
              errors.password ? 'border-red-500/50' : 'border-white/10'
            )}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
      </div>

      <Button
        type="submit"
        variant="glow"
        size="lg"
        loading={isSubmitting}
        className="w-full mt-2"
      >
        Sign In
      </Button>
    </motion.form>
  );
}
