import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { GlassPanel } from '@/components/ui';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  return (
    <GlassPanel strength="strong" className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Reset your password</h2>
        <p className="text-white/50 text-sm mt-1">
          Enter your email and we&apos;ll send you a reset link
        </p>
      </div>

      <ForgotPasswordForm />

      <p className="text-center text-sm text-white/40 mt-6">
        Remember your password?{' '}
        <Link
          href="/auth/login"
          className="text-electric-purple hover:text-white transition-colors font-medium"
        >
          Sign in
        </Link>
      </p>
    </GlassPanel>
  );
}
