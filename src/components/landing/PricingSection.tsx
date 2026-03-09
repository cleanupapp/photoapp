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
    price: "0",
    period: "/month",
    description: "Perfect for testing the waters.",
    features: [
      "10 Image Generations / mo",
      "Standard Resolution Export",
      "Basic Backgrounds",
      "Watermarked Results"
    ],
    cta: "Start Free",
    variant: "outline" as const,
    popular: false,
    priceId: null,
    tierKey: "free"
  },
  {
    name: "Pro",
    price: "49",
    period: "/month",
    description: "For professional photographers and agencies.",
    features: [
      "500 Image Generations / mo",
      "8K Ultra-HD Export",
      "Advanced Lighting Controls",
      "Priority GPU Generation",
      "Commercial License"
    ],
    cta: "Upgrade to Pro",
    variant: "default" as const,
    popular: true,
    priceId: "price_1T8NYBFBujpvbBXmmCRmygLo",
    tierKey: "pro"
  },
  {
    name: "Agency",
    price: "199",
    period: "/month",
    description: "Unlimited generation for high-volume teams.",
    features: [
      "Unlimited Generations",
      "Custom Workflow Presets",
      "API Access",
      "Dedicated Account Manager",
      "Enterprise SLA"
    ],
    cta: "Contact Sales",
    variant: "outline" as const,
    popular: false,
    priceId: "price_1T8NcbFBujpvbBXmBw1EwG9G",
    tierKey: "agency"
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
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to initialize checkout');
      }

      const data = await res.json();
      if (data?.url) {
        window.location.href = data.url; // Use internal router redirect to maintain state
      }
    } catch (err: any) {
      toast({ title: "Checkout failed", description: err.message, variant: "destructive" });
    } finally {
      setLoadingPlan(null);
    }
  };

  const isCurrentPlan = (tierKey: string) => subscribed && tier === tierKey;

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="font-body text-sm uppercase tracking-[0.2em] text-primary mb-4 font-semibold">
            Simple Pricing
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Invest in your <span className="text-gradient-nova italic">Image</span>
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
                className={`relative bg-card rounded-2xl p-8 shadow-soft border ${plan.popular ? 'border-primary shadow-[0_0_20px_rgba(200,245,66,0.2)]' : 'border-border/50 hover:shadow-elevated transition-shadow'} flex flex-col`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground font-body text-xs font-semibold uppercase tracking-wider py-1 px-4 rounded-full">
                    Most Popular
                  </div>
                )}

                <div className="mb-8">
                  <h3 className="font-display text-2xl font-semibold text-foreground mb-2">
                    {plan.name}
                  </h3>
                  <p className="font-body text-muted-foreground text-sm h-10">
                    {plan.description}
                  </p>
                </div>

                <div className="mb-8 flex items-end gap-1">
                  <span className="font-display text-4xl lg:text-5xl font-bold text-foreground">
                    ${plan.price}
                  </span>
                  <span className="font-body text-sm opacity-60">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-primary shrink-0" />
                      <span className="font-body text-sm text-foreground/80">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                {current ? (
                  <Button variant={plan.popular ? "default" : "outline"} className="w-full h-12 mt-auto font-medium" disabled>
                    Current Plan
                  </Button>
                ) : plan.priceId ? (
                  <Button
                    size="lg"
                    variant={plan.popular ? "default" : "outline"}
                    className={`w-full h-12 mt-auto font-medium ${plan.popular
                      ? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(200,245,66,0.3)]'
                      : 'bg-transparent border-border/50 hover:bg-muted text-foreground'
                      }`}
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
