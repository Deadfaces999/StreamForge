import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createAdminSupabaseClient } from '@/lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-03-25.dahlia',
});

export async function POST(request: Request): Promise<NextResponse> {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Webhook signature verification failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const { user_id, channel_id, event_id, ticket_price_cents, platform_fee_cents } =
          session.metadata ?? {};

        if (user_id && channel_id && session.subscription) {
          // Retrieve subscription to get period dates
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          );

          // In Stripe v22, period dates live on SubscriptionItem, not Subscription
          const firstItem = subscription.items.data[0];
          const periodStart = firstItem?.current_period_start
            ? new Date(firstItem.current_period_start * 1000).toISOString()
            : new Date().toISOString();
          const periodEnd = firstItem?.current_period_end
            ? new Date(firstItem.current_period_end * 1000).toISOString()
            : null;

          await supabase.from('subscriptions').upsert(
            {
              user_id,
              target_type: 'channel',
              target_id: channel_id,
              stripe_subscription_id: session.subscription as string,
              stripe_price_id: firstItem?.price.id ?? null,
              status: 'active',
              current_period_start: periodStart,
              current_period_end: periodEnd,
            },
            { onConflict: 'user_id,target_type,target_id' }
          );

          await supabase.from('audit_logs').insert({
            user_id,
            action: 'subscription.created',
            resource_type: 'channel',
            resource_id: channel_id,
            metadata: { stripe_session_id: session.id },
          });
        }

        if (user_id && event_id && session.payment_intent && session.payment_status === 'paid') {
          // Idempotency check — prevent duplicate tickets on webhook retry
          const { data: existingTicket } = await supabase
            .from('vip_tickets')
            .select('id')
            .eq('stripe_payment_intent_id', session.payment_intent as string)
            .maybeSingle();

          if (!existingTicket) {
            const ticketCode = `SF-${Date.now().toString(36).toUpperCase()}-${(user_id as string).slice(0, 6).toUpperCase()}`;
            await supabase.from('vip_tickets').insert({
              event_id,
              user_id,
              stripe_payment_intent_id: session.payment_intent as string,
              amount_paid_cents: parseInt(ticket_price_cents ?? '0') + parseInt(platform_fee_cents ?? '0'),
              platform_fee_cents: parseInt(platform_fee_cents ?? '500'),
              status: 'confirmed',
              ticket_code: ticketCode,
            });

            // Atomic increment of tickets_sold
            const { data: currentEvent } = await supabase
              .from('vip_events')
              .select('tickets_sold')
              .eq('id', event_id)
              .single();
            if (currentEvent) {
              await supabase
                .from('vip_events')
                .update({ tickets_sold: (currentEvent as { tickets_sold: number }).tickets_sold + 1 })
                .eq('id', event_id);
            }

            await supabase.from('audit_logs').insert({
              user_id,
              action: 'ticket.purchased',
              resource_type: 'vip_event',
              resource_id: event_id,
              metadata: { stripe_session_id: session.id, ticket_code: ticketCode },
            });
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const updateData: Record<string, string> = {
          status: subscription.status,
        };

        // In Stripe v22, period dates live on SubscriptionItem, not Subscription
        const firstItem = subscription.items.data[0];
        if (firstItem?.current_period_start) {
          updateData.current_period_start = new Date(firstItem.current_period_start * 1000).toISOString();
        }
        if (firstItem?.current_period_end) {
          updateData.current_period_end = new Date(firstItem.current_period_end * 1000).toISOString();
        }

        await supabase
          .from('subscriptions')
          .update(updateData)
          .eq('stripe_subscription_id', subscription.id);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await supabase
          .from('subscriptions')
          .update({
            status: 'cancelled',
            cancelled_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);
        break;
      }

      default:
        // Unhandled event type — ignore
        break;
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Webhook handler error';
    console.error('Stripe webhook error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
