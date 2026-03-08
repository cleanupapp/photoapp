"use client";
"use client";
"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-image.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroImage.src}
          alt="Premium fashion photography studio"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
      </div>

      <div className="container mx-auto px-6 relative z-10 pt-24">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="font-body text-sm uppercase tracking-[0.2em] text-gold-light mb-6"
          >
            AI-Powered Photo Enhancement
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.1] text-background mb-6"
          >
            Turn Your Photos Into{" "}
            <span className="italic text-gold-light">Campaign-Ready</span>{" "}
            Images
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="font-body text-lg text-background/70 mb-10 max-w-lg leading-relaxed"
          >
            AI-powered enhancement for models, agencies, and creators who need polished,
            premium, professional visuals — in minutes, not hours.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="flex flex-wrap gap-4"
          >
            <Button variant="gold" size="lg" asChild>
              <Link href="/login?mode=signup">Start Free</Link>
            </Button>
            <Button variant="gold-outline" size="lg" asChild className="border-gold-light text-gold-light hover:bg-gold-light hover:text-foreground">
              <Link href="/pricing">See Pricing</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="mt-12 flex items-center gap-6"
          >
            {["Preserve Identity", "Natural Texture", "Advert-Ready"].map((tag) => (
              <span key={tag} className="font-body text-xs uppercase tracking-wider text-background/50">
                ✦ {tag}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
