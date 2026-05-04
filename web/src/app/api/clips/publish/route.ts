import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json() as { clipId?: string };
    const { clipId } = body;
    if (!clipId) return NextResponse.json({ error: 'Missing clipId' }, { status: 400 });

    // Verify ownership
    const { data: clip } = await supabase
      .from('clips')
      .select('creator_id')
      .eq('id', clipId)
      .single();

    if (!clip || (clip as { creator_id: string }).creator_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { error } = await supabase
      .from('clips')
      .update({ is_published: true, published_at: new Date().toISOString() })
      .eq('id', clipId)
      .eq('creator_id', user.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
