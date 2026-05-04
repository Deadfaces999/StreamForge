'use client';

import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { signUpWithEmail } from '@/lib/auth/actions';
import { registerSchema, type RegisterFormData } from '@/lib/validations/auth';
import { fadeIn } from '@/lib/motion-variants';
import { createClient as createBrowserSupabaseClient } from '@/lib/supabase/client';

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken'
  >('idle');

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const watchedUsername = useWatch({ control, name: 'username' });

  // Debounced username availability check
  useEffect(() => {
    if (!watchedUsername || watchedUsername.length < 3) {
      setUsernameStatus('idle');
      return;
    }

    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      const supabase = createBrowserSupabaseClient();
      const { count } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('username', watchedUsername);
      setUsernameStatus((count ?? 0) === 0 ? 'available' : 'taken');
    }, 500);

    return () => clearTimeout(timer);
  }, [watchedUsername]);

  const onSubmit = async (data: RegisterFormData) => {
    if (usernameStatus === 'taken') {
      setServerError('That username is already taken');
      return;
    }
    setIsSubmitting(true);
    setServerError(null);
    try {
      const formData = new FormData();
      formData.set('email', data.email);
      formData.set('password', data.password);
      formData.set('displayName', data.displayName);
      formData.set('username', data.username);
      const result = await signUpWithEmail(formData);
      if (result.success && result.redirectTo) {
        router.push(result.redirectTo);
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

      {/* Display Name */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-white/70">Display Name</label>
        <input
          {...register('displayName')}
          type="text"
          placeholder="Your Name"
          className={cn(
            'w-full h-11 px-4 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
            'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50',
            'transition-all duration-200',
            errors.displayName ? 'border-red-500/50' : 'border-white/10'
          )}
        />
        {errors.displayName && (
          <p className="text-xs text-red-400">{errors.displayName.message}</p>
        )}
      </div>

      {/* Username */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-white/70">Username</label>
        <div className="relative">
          <input
            {...register('username')}
            type="text"
            placeholder="your_username"
            className={cn(
              'w-full h-11 px-4 pr-10 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
              'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50',
              'transition-all duration-200',
              errors.username || usernameStatus === 'taken'
                ? 'border-red-500/50'
                : usernameStatus === 'available'
                  ? 'border-green-500/50'
                  : 'border-white/10'
            )}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {usernameStatus === 'checking' && (
              <Loader2 className="h-4 w-4 text-white/30 animate-spin" />
            )}
            {usernameStatus === 'available' && <CheckCircle className="h-4 w-4 text-green-400" />}
            {usernameStatus === 'taken' && <AlertCircle className="h-4 w-4 text-red-400" />}
          </div>
        </div>
        {errors.username && <p className="text-xs text-red-400">{errors.username.message}</p>}
        {usernameStatus === 'taken' && !errors.username && (
          <p className="text-xs text-red-400">Username is already taken</p>
        )}
        {usernameStatus === 'available' && !errors.username && (
          <p className="text-xs text-green-400">Username is available</p>
        )}
      </div>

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
        <label className="text-sm font-medium text-white/70">Password</label>
        <div className="relative">
          <input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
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

      {/* Confirm Password */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-white/70">Confirm Password</label>
        <div className="relative">
          <input
            {...register('confirmPassword')}
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            className={cn(
              'w-full h-11 px-4 pr-11 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
              'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50',
              'transition-all duration-200',
              errors.confirmPassword ? 'border-red-500/50' : 'border-white/10'
            )}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          >
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Terms */}
      <div className="flex items-start gap-3">
        <input
          {...register('agreeToTerms')}
          type="checkbox"
          id="agreeToTerms"
          className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/5 accent-electric-purple"
        />
        <label htmlFor="agreeToTerms" className="text-xs text-white/40 leading-relaxed">
          I agree to the{' '}
          <a href="/terms" className="text-electric-purple hover:text-white transition-colors">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="text-electric-purple hover:text-white transition-colors">
            Privacy Policy
          </a>
        </label>
      </div>
      {errors.agreeToTerms && (
        <p className="text-xs text-red-400">{errors.agreeToTerms.message}</p>
      )}

      <Button
        type="submit"
        variant="glow"
        size="lg"
        loading={isSubmitting}
        className="w-full mt-2"
      >
        Create Account
      </Button>
    </motion.form>
  );
}
