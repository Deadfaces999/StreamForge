import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createServerSupabaseClient } from '@/lib/supabase';
import { getChannelById } from '@/lib/services';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-03-25.dahlia',
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as { channelId?: string; type?: string };
    const { channelId, type } = body;

    if (!channelId || !type) {
      return NextResponse.json(
        { error: 'Missing channelId or type' },
        { status: 400 }
      );
    }

    // Get channel details
    const channelResult = await getChannelById(channelId);
    if (!channelResult.data || !channelResult.data.monthly_price_cents) {
      return NextResponse.json(
        { error: 'Channel not found or not a paid channel' },
        { status: 404 }
      );
    }

    const channel = channelResult.data;

    // Get or create Stripe customer
    const { data: profileData } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single<{ stripe_customer_id: string | null }>();

    let customerId = profileData?.stripe_customer_id ?? undefined;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;
      await supabase
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id);
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${channel.name} — Monthly Subscription`,
              description: channel.tagline ?? undefined,
            },
            unit_amount: channel.monthly_price_cents!,
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/channels/${channel.slug}?subscribed=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/channels/${channel.slug}`,
      metadata: {
        user_id: user.id,
        channel_id: channelId,
        type,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
