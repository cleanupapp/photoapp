"use client";
"use client";
import { motion } from "framer-motion";
import beforeAfterImage from "@/assets/before-after.jpg";

const BeforeAfterSection = () => {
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
          <p className="font-body text-sm uppercase tracking-[0.2em] text-accent mb-4">
            The Lumière Difference
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Polished, Not <span className="italic">Processed</span>
          </h2>
          <p className="font-body text-muted-foreground max-w-xl mx-auto">
            See how Lumière enhances photos while preserving the natural beauty, skin texture, and identity that makes each model unique.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <div className="rounded-lg overflow-hidden shadow-elevated">
            <img
              src={beforeAfterImage.src}
              alt="Before and after photo enhancement showing natural, realistic retouching"
              className="w-full h-auto"
            />
          </div>
          <div className="flex justify-between mt-4 px-4">
            <span className="font-body text-xs uppercase tracking-widest text-muted-foreground">Before</span>
            <span className="font-body text-xs uppercase tracking-widest text-accent">After — Editorial Preset</span>
          </div>
        </motion.div>

        {/* Preset examples */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 max-w-3xl mx-auto">
          {[
            { name: "Natural Beauty", desc: "Subtle, authentic glow" },
            { name: "Editorial Luxury", desc: "High-end magazine look" },
            { name: "Commercial Clean", desc: "Brand-ready polish" },
            { name: "Social Ad Ready", desc: "Optimized for engagement" },
          ].map((preset, i) => (
            <motion.div
              key={preset.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="bg-card rounded-md p-4 text-center shadow-soft"
            >
              <p className="font-display text-sm font-semibold text-foreground mb-1">{preset.name}</p>
              <p className="font-body text-xs text-muted-foreground">{preset.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BeforeAfterSection;
