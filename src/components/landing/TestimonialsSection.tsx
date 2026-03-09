"use client";
"use client";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sophia R.",
    role: "Fashion Model, NYC",
    quote: "ModelPic gives me agency-quality retouching in minutes. My comp card photos have never looked better.",
    stars: 5,
  },
  {
    name: "James K.",
    role: "Talent Manager",
    quote: "We process 200+ photos a week. ModelPic cut our editing time by 80% while keeping the natural look our clients demand.",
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
            Industry Trusted
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Used by <span className="text-gradient-nova italic">Top Agencies</span>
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
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-primary text-primary drop-shadow-[0_0_8px_rgba(200,245,66,0.3)]" />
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
