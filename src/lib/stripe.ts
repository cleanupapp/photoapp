import Stripe from 'stripe';

// Stripe secret key is loaded from env


export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_123', {
    apiVersion: '2026-02-25.clover',
    appInfo: {
        name: 'CleanUp App',
        version: '0.1.0',
    },
});
