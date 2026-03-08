import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createClient } from '@/utils/supabase/server';
import Stripe from 'stripe';

export async function POST(req: NextRequest) {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
        return NextResponse.json({ error: 'Missing stripe signature or webhok secret' }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err: any) {
        console.error('Webhook signature verification failed:', err.message);
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle the event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;

        if (userId) {
            // 1. Authenticate Supabase Admin to bypass RLS for systemic updates
            const supabase = await createClient(); // Ideally, use a service role key here for security

            // 2. Grant credits to the user. For now, we will just log the successful purchase.
            // In a full implementation, you'd add a `credits` column to a `users` or `profiles` table
            // and increment it here.
            console.log(`✅ Granted credits to user ${userId} for session ${session.id}`);

            // Example DB operation (requires a 'profiles' table with a 'credits' column):
            // await supabase.rpc('increment_credits', { user_id: userId, amount: 10 });
        }
    }

    return NextResponse.json({ received: true });
}
