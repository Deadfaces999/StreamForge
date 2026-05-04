'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { CheckCircle, Tv, Users } from 'lucide-react';
import { Button, GlassPanel, Badge } from '@/components/ui';
import { cn } from '@/lib/cn';
import { updateUserProfile } from '@/lib/auth/actions';
import { onboardingStep1Schema, type OnboardingStep1Data } from '@/lib/validations/auth';
import { useAuthStore } from '@/lib/stores/auth.store';
import { fadeIn, slideInUp } from '@/lib/motion-variants';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setProfile } = useAuthStore();
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<'viewer' | 'creator'>('viewer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<OnboardingStep1Data>({
    resolver: zodResolver(onboardingStep1Schema),
  });

  const handleStep1 = handleSubmit(() => {
    setStep(2);
  });

  const handleComplete = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const { username, displayName } = getValues();
      const result = await updateUserProfile(user.id, {
        username,
        display_name: displayName,
        role: selectedRole,
      });
      if (result.success) {
        // Refresh profile in store
        const { createClient: createBrowserSupabaseClient } = await import('@/lib/supabase/client');
        const supabase = createBrowserSupabaseClient();
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (data) setProfile(data);
        router.push('/');
        router.refresh();
      } else {
        setError(result.error ?? 'Something went wrong');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient glows */}
      <div
        className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ background: '#7B4DFF' }}
      />
      <div
        className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: '#FF3AF2' }}
      />

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient">StreamForge</h1>
          <p className="text-white/40 text-sm mt-1">Let&apos;s set up your universe</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                s === step
                  ? 'w-8 bg-electric-purple'
                  : s < step
                    ? 'w-4 bg-electric-purple/60'
                    : 'w-4 bg-white/10'
              )}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Identity */}
          {step === 1 && (
            <motion.div
              key="step1"
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, x: -20 }}
            >
              <GlassPanel strength="strong" className="p-8">
                <h2 className="text-xl font-bold text-white mb-1">Who are you?</h2>
                <p className="text-white/40 text-sm mb-6">Set your identity on StreamForge</p>

                <form onSubmit={handleStep1} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-white/70">Display Name</label>
                    <input
                      {...register('displayName')}
                      type="text"
                      placeholder="Your Name"
                      className={cn(
                        'w-full h-11 px-4 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
                        'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50 transition-all',
                        errors.displayName ? 'border-red-500/50' : 'border-white/10'
                      )}
                    />
                    {errors.displayName && (
                      <p className="text-xs text-red-400">{errors.displayName.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-white/70">Username</label>
                    <input
                      {...register('username')}
                      type="text"
                      placeholder="your_username"
                      className={cn(
                        'w-full h-11 px-4 rounded-xl bg-white/5 border text-white placeholder:text-white/20',
                        'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50 transition-all',
                        errors.username ? 'border-red-500/50' : 'border-white/10'
                      )}
                    />
                    {errors.username && (
                      <p className="text-xs text-red-400">{errors.username.message}</p>
                    )}
                  </div>

                  <Button type="submit" variant="glow" size="lg" className="w-full mt-2">
                    Continue
                  </Button>
                </form>
              </GlassPanel>
            </motion.div>
          )}

          {/* Step 2: Role */}
          {step === 2 && (
            <motion.div
              key="step2"
              variants={slideInUp}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, x: -20 }}
            >
              <GlassPanel strength="strong" className="p-8">
                <h2 className="text-xl font-bold text-white mb-1">
                  How will you use StreamForge?
                </h2>
                <p className="text-white/40 text-sm mb-6">You can always change this later</p>

                {error && (
                  <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 mb-6">
                  {/* Viewer */}
                  <motion.button
                    type="button"
                    onClick={() => setSelectedRole('viewer')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      'flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all duration-200',
                      selectedRole === 'viewer'
                        ? 'border-electric-purple bg-electric-purple/10 glow-purple'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    )}
                  >
                    <Users className="h-8 w-8 text-electric-purple" />
                    <div className="text-center">
                      <p className="font-semibold text-white">I&apos;m a Viewer</p>
                      <p className="text-xs text-white/40 mt-1">Watch, discover, join parties</p>
                    </div>
                    {selectedRole === 'viewer' && (
                      <Badge variant="premium" size="sm">
                        Selected
                      </Badge>
                    )}
                  </motion.button>

                  {/* Creator */}
                  <motion.button
                    type="button"
                    onClick={() => setSelectedRole('creator')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      'flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all duration-200',
                      selectedRole === 'creator'
                        ? 'border-plasma-pink bg-plasma-pink/10 glow-pink'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    )}
                  >
                    <Tv className="h-8 w-8 text-plasma-pink" />
                    <div className="text-center">
                      <p className="font-semibold text-white">I&apos;m a Creator</p>
                      <p className="text-xs text-white/40 mt-1">Build channels &amp; networks</p>
                    </div>
                    {selectedRole === 'creator' && (
                      <Badge variant="creator" size="sm">
                        Selected
                      </Badge>
                    )}
                  </motion.button>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    size="lg"
                    className="flex-1"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    variant="glow"
                    size="lg"
                    className="flex-1"
                    loading={isSubmitting}
                    onClick={handleComplete}
                    leftIcon={!isSubmitting ? <CheckCircle className="h-4 w-4" /> : undefined}
                  >
                    {isSubmitting ? 'Setting up...' : 'Enter StreamForge'}
                  </Button>
                </div>
              </GlassPanel>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
