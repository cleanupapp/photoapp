"use client";
"use client";
import { motion } from "framer-motion";
import { Sparkles, Eye, Palette, Shield, Zap, Image } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "Intelligent Skin Retouching",
    description: "Smooth blemishes while preserving natural skin texture and pores. No plastic, uncanny results.",
  },
  {
    icon: Eye,
    title: "Eye & Teeth Enhancement",
    description: "Brighten eyes and whiten teeth with subtle, realistic precision that looks effortless.",
  },
  {
    icon: Palette,
    title: "Color Grading & Lighting",
    description: "Professional color correction and lighting adjustments tuned for fashion and beauty campaigns.",
  },
  {
    icon: Shield,
    title: "Identity Preservation",
    description: "Our AI never alters your unique features. Your face, your identity — only polished, never changed.",
  },
  {
    icon: Zap,
    title: "One-Click Presets",
    description: "Editorial, commercial, high-fashion, social media — choose a preset and get agency-quality in seconds.",
  },
  {
    icon: Image,
    title: "Multi-Format Export",
    description: "Export optimized for Instagram, TikTok, portfolio, print, ecommerce, or agency submissions.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-24 bg-gradient-dark">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="font-body text-sm uppercase tracking-[0.2em] text-primary mb-4 font-semibold">
            Why ModelPic
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Enhancement Designed for{" "}
            <span className="italic text-gradient-nova">the Industry</span>
          </h2>
          <p className="font-body text-muted-foreground max-w-xl mx-auto">
            Every tool, preset, and workflow is crafted specifically for fashion, beauty, and commercial photography.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="bg-background rounded-lg p-8 shadow-soft hover:shadow-elevated transition-shadow group"
            >
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-5 h-5 text-primary drop-shadow-[0_0_8px_rgba(200,245,66,0.5)]" />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
