"use client";
"use client";
"use client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const CTASection = () => {
  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto text-center"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Ready to Elevate Your{" "}
            <span className="italic text-gradient-gold">Portfolio?</span>
          </h2>
          <p className="font-body text-muted-foreground mb-8 max-w-lg mx-auto">
            Join thousands of models and agencies using ModelPic to create advert-ready imagery. Start free — no credit card required.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" className="w-full sm:w-auto font-body text-base bg-gradient-gold text-primary-foreground shadow-gold hover:opacity-90" asChild>
              <Link href="/login?mode=signup">Start Free Today</Link>
            </Button>
            <Button variant="gold-outline" size="lg" asChild>
              <Link href="/features">Explore Features</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
