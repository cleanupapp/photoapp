"use client";
"use client";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sophia R.",
    role: "Fashion Model, NYC",
    quote: "Lumière gives me agency-quality retouching in minutes. My comp card photos have never looked better.",
    stars: 5,
  },
  {
    name: "James K.",
    role: "Talent Manager",
    quote: "We process 200+ photos a week. Lumière cut our editing time by 80% while keeping the natural look our clients demand.",
    stars: 5,
  },
  {
    name: "Amara D.",
    role: "Beauty Influencer",
    quote: "Finally, an AI tool that doesn't make me look like a different person. It enhances what's there — nothing more.",
    stars: 5,
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-24 bg-primary text-primary-foreground">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="font-body text-sm uppercase tracking-[0.2em] text-gold-light mb-4">
            Trusted by Professionals
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold mb-4">
            What Our Users <span className="italic">Say</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="bg-charcoal-light/50 rounded-lg p-8"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.stars }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-gold text-gold" />
                ))}
              </div>
              <p className="font-body text-sm leading-relaxed text-primary-foreground/80 mb-6 italic">
                "{t.quote}"
              </p>
              <div>
                <p className="font-display text-sm font-semibold">{t.name}</p>
                <p className="font-body text-xs text-primary-foreground/50">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
