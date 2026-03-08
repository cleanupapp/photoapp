"use client";
"use client";
"use client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { STRIPE_TIERS } from "@/lib/stripe-config";
import { toast } from "@/hooks/use-toast";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "",
    description: "Try Lumière with basic enhancements",
    features: [
      "3 images per month",
      "Basic enhancement presets",
      "Standard export quality",
      "Watermarked exports",
    ],
    cta: "Get Started",
    variant: "luxury" as const,
    highlight: false,
    priceId: null,
    tierKey: "free" as const,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "For professional models and creators",
    features: [
      "Unlimited enhancements",
      "All premium presets",
      "HD & print-quality export",
      "No watermarks",
      "Before/after proofing",
      "Priority processing",
    ],
    cta: "Start Pro Trial",
    variant: "gold" as const,
    highlight: true,
    priceId: STRIPE_TIERS.pro.price_id,
    tierKey: "pro" as const,
  },
  {
    name: "Agency",
    price: "$99",
    period: "/month",
    description: "For teams managing multiple talents",
    features: [
      "Everything in Pro",
      "5 team seats included",
      "Shared talent folders",
      "Bulk enhancement",
      "Central billing",
      "Dedicated support",
    ],
    cta: "Contact Sales",
    variant: "luxury" as const,
    highlight: false,
    priceId: STRIPE_TIERS.agency.price_id,
    tierKey: "agency" as const,
  },
];

const PricingSection = () => {
  const { user } = useAuth();
  const { tier, subscribed } = useSubscription();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleCheckout = async (priceId: string | null, planName: string) => {
    if (!priceId) {
      // Free plan — just go to signup
      return;
    }

    if (!user) {
      toast({ title: "Please sign in first", description: "You need an account to subscribe." });
      return;
    }

    setLoadingPlan(planName);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { priceId },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err: any) {
      toast({ title: "Checkout failed", description: err.message, variant: "destructive" });
    } finally {
      setLoadingPlan(null);
    }
  };

  const isCurrentPlan = (tierKey: string) => subscribed && tier === tierKey;

  return (
    <section className="py-24 bg-gradient-cream">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="font-body text-sm uppercase tracking-[0.2em] text-accent mb-4">
            Pricing
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Invest in Your <span className="italic">Image</span>
          </h2>
          <p className="font-body text-muted-foreground max-w-xl mx-auto">
            Choose the plan that fits your career. Upgrade or cancel anytime.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, i) => {
            const current = isCurrentPlan(plan.tierKey);
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className={`rounded-lg p-8 relative ${plan.highlight
                    ? "bg-primary text-primary-foreground shadow-elevated ring-2 ring-accent scale-105"
                    : "bg-background text-foreground shadow-soft"
                  } ${current ? "ring-2 ring-accent" : ""}`}
              >
                {current && (
                  <span className="absolute top-3 right-3 bg-accent text-accent-foreground text-xs font-body font-semibold px-2 py-0.5 rounded">
                    Your Plan
                  </span>
                )}
                <p className="font-body text-sm uppercase tracking-wider mb-2 opacity-70">
                  {plan.name}
                </p>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="font-display text-4xl font-bold">{plan.price}</span>
                  <span className="font-body text-sm opacity-60">{plan.period}</span>
                </div>
                <p className="font-body text-sm opacity-60 mb-6">{plan.description}</p>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.highlight ? "text-gold-light" : "text-accent"}`} />
                      <span className="font-body text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {current ? (
                  <Button variant={plan.highlight ? "gold" : plan.variant} className="w-full" disabled>
                    Current Plan
                  </Button>
                ) : plan.priceId ? (
                  <Button
                    variant={plan.highlight ? "gold" : plan.variant}
                    className="w-full"
                    onClick={() => handleCheckout(plan.priceId, plan.name)}
                    disabled={loadingPlan === plan.name}
                  >
                    {loadingPlan === plan.name ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Loading…</>
                    ) : (
                      plan.cta
                    )}
                  </Button>
                ) : (
                  <Button variant={plan.variant} className="w-full" asChild>
                    <Link href="/auth?mode=signup">{plan.cta}</Link>
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10 font-body text-sm text-muted-foreground"
        >
          Need one-off edits? <Link href="/pricing" className="text-accent underline underline-offset-4">Buy credit packs</Link> starting at $5.
        </motion.p>
      </div>
    </section>
  );
};

export default PricingSection;
