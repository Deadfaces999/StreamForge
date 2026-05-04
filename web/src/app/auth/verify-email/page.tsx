import { GlassPanel } from '@/components/ui';
import Link from 'next/link';
import { Mail } from 'lucide-react';

export default function VerifyEmailPage() {
  return (
    <GlassPanel strength="strong" className="p-8 text-center">
      <div className="flex justify-center mb-4">
        <div className="h-16 w-16 rounded-full bg-electric-purple/20 flex items-center justify-center glow-purple">
          <Mail className="h-8 w-8 text-electric-purple" />
        </div>
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Check your email</h2>
      <p className="text-white/50 text-sm mb-6">
        We&apos;ve sent a confirmation link to your email address. Click the link to activate your
        account.
      </p>
      <p className="text-white/30 text-xs">
        Didn&apos;t receive it?{' '}
        <Link href="/auth/login" className="text-electric-purple hover:text-white transition-colors">
          Try signing in
        </Link>{' '}
        or check your spam folder.
      </p>
    </GlassPanel>
  );
}
