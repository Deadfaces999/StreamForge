import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

interface CreatePartyBody {
  title?: string;
  content_url?: string;
  content_title?: string;
  description?: string;
  is_public?: boolean;
  max_participants?: number;
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json() as CreatePartyBody;
    const { title, content_url, content_title, description, is_public, max_participants } = body;

    if (!title || !content_url || !content_title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data: party, error } = await supabase
      .from('watch_parties')
      .insert({
        host_id: user.id, // server-verified, not from client
        title,
        content_url,
        content_title,
        description,
        is_public: is_public ?? true,
        max_participants,
        invite_code: generateInviteCode(),
        status: 'live',
        started_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error || !party) {
      return NextResponse.json({ error: error?.message ?? 'Failed to create party' }, { status: 500 });
    }

    return NextResponse.json({ id: (party as { id: string }).id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
