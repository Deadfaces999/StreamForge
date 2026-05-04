import { LoginForm } from '@/components/auth/LoginForm';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { GlassPanel } from '@/components/ui';
import Link from 'next/link';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const next = params.next;

  return (
    <GlassPanel strength="strong" className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Welcome back</h2>
        <p className="text-white/50 text-sm mt-1">Sign in to your StreamForge account</p>
      </div>

      <OAuthButtons mode="login" />

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-3 bg-transparent text-white/30">or continue with email</span>
        </div>
      </div>

      <LoginForm next={next} />

      <p className="text-center text-sm text-white/40 mt-6">
        Don&apos;t have an account?{' '}
        <Link
          href="/auth/register"
          className="text-electric-purple hover:text-white transition-colors font-medium"
        >
          Create one
        </Link>
      </p>
    </GlassPanel>
  );
}
