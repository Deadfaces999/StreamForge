import { RegisterForm } from '@/components/auth/RegisterForm';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { GlassPanel } from '@/components/ui';
import Link from 'next/link';

export default function RegisterPage() {
  return (
    <GlassPanel strength="strong" className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Create your account</h2>
        <p className="text-white/50 text-sm mt-1">Join the StreamForge universe</p>
      </div>

      <OAuthButtons mode="register" />

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-3 bg-transparent text-white/30">or register with email</span>
        </div>
      </div>

      <RegisterForm />

      <p className="text-center text-sm text-white/40 mt-6">
        Already have an account?{' '}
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
