import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createServerSupabaseClient } from '@/lib/supabase';
import { getVipEventById } from '@/lib/services';
import { CREATOR_PRICING } from '@/lib/tokens';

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

    const body = (await request.json()) as { eventId?: string };
    const { eventId } = body;

    if (!eventId) {
      return NextResponse.json({ error: 'Missing eventId' }, { status: 400 });
    }

    // Get event details
    const eventResult = await getVipEventById(eventId);
    if (!eventResult.data) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventResult.data;

    // Check event is purchasable
    if (event.status !== 'published' && event.status !== 'live') {
      return NextResponse.json(
        { error: 'Event is not available for purchase' },
        { status: 400 }
      );
    }

    // Check sold out
    if (event.max_tickets !== null && event.tickets_sold >= event.max_tickets) {
      return NextResponse.json({ error: 'Event is sold out' }, { status: 400 });
    }

    // Check user doesn't already have a ticket
    const { data: existingTicket } = await supabase
      .from('vip_tickets')
      .select('id')
      .eq('user_id', user.id)
      .eq('event_id', eventId)
      .single();

    if (existingTicket) {
      return NextResponse.json(
        { error: 'You already have a ticket for this event' },
        { status: 400 }
      );
    }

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

    // Total = ticket price + platform fee
    const totalCents =
      event.ticket_price_cents + CREATOR_PRICING.vipTicketPlatformFeeCents;

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: event.title,
              description: `VIP ${event.event_type} with ${event.creator.display_name}`,
            },
            unit_amount: totalCents,
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/events/${eventId}?ticket=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/events/${eventId}`,
      metadata: {
        user_id: user.id,
        event_id: eventId,
        ticket_price_cents: event.ticket_price_cents.toString(),
        platform_fee_cents: CREATOR_PRICING.vipTicketPlatformFeeCents.toString(),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
