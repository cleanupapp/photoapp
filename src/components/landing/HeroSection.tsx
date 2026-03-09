"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Zap } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background pt-20">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 z-0 opacity-20">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/30 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-500/20 blur-[150px] rounded-full mix-blend-screen" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

          {/* Left Content Area */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-medium tracking-widest uppercase mb-8"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>ModelPic Engine Live</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7, ease: "easeOut" }}
              className="font-display text-5xl lg:text-7xl xl:text-8xl font-bold leading-[1.05] tracking-tight mb-8"
            >
              Masterpiece <br className="hidden lg:block" />
              <span className="text-gradient-nova italic pr-2">Generation.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="font-body text-lg lg:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
            >
              The world's most advanced AI photography engine. Instantly transform raw photos into high-fashion editorial campaigns with flawless identity preservation.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Button size="lg" className="h-14 px-8 w-full sm:w-auto text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-[0_0_30px_rgba(200,245,66,0.25)] transition-all hover:scale-105" asChild>
                <Link href="/login?mode=signup">
                  <Sparkles className="w-5 h-5 mr-3" /> Start Generating For Free
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 w-full sm:w-auto text-base font-medium rounded-xl border-border/50 hover:bg-muted text-foreground transition-all" asChild>
                <Link href="/pricing">
                  View Pricing <ArrowRight className="w-5 h-5 ml-2 opacity-70" />
                </Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1 }}
              className="mt-14 flex flex-wrap justify-center lg:justify-start items-center gap-x-8 gap-y-4"
            >
              {["Identity Lock Architecture", "Studio Lighting Engine", "8K Resolution Export"].map((feature) => (
                <div key={feature} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">{feature}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Visual Area - Glassmorphic Showcase */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
            className="flex-1 w-full max-w-lg lg:max-w-none hidden md:block relative perspective-1000"
          >
            <div className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden border border-border/50 bg-card shadow-2xl backdrop-blur-xl transform rotate-y-[-5deg] rotate-x-[5deg] transition-transform duration-700 hover:rotate-0">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent z-10 pointer-events-none" />
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=1080"
                alt="ModelPic AI Generation Example"
                className="w-full h-full object-cover opacity-90 sepia-[0.2] contrast-125"
              />
              <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-background via-background/80 to-transparent z-20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary font-mono text-xs uppercase tracking-widest font-semibold mb-1">Generated by ModelPic</p>
                    <p className="text-foreground font-display text-2xl">Parisian Haute Couture</p>
                  </div>
                  <div className="w-12 h-12 rounded-full border border-primary/30 flex items-center justify-center bg-background/50 backdrop-blur-md">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Floating Elements */}
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/20 blur-3xl rounded-full mix-blend-screen" />
            <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-pink-500/20 blur-3xl rounded-full mix-blend-screen" />
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
