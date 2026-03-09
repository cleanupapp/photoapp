"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
    { q: "How does ModelPic enhance my photos?", a: "ModelPic uses AI trained specifically on fashion and beauty photography to intelligently enhance skin, lighting, color, and detail — while preserving your natural features and identity." },
    { q: "Will my photos look over-edited or fake?", a: "Never. Our core principle is realism. Every enhancement preserves natural skin texture, pores, and facial identity. You'll look polished, not plastic." },
    { q: "What file formats can I upload?", a: "We support JPEG, PNG, TIFF, and HEIC. We recommend high-resolution images for the best results." },
    { q: "Can I use ModelPic for agency comp cards?", a: "Absolutely. Our Commercial Clean and Natural Beauty presets are perfect for comp cards and agency submissions." },
    { q: "Is there a free plan?", a: "Yes! Start with 3 free enhanced images per month. Pro plans start at $29/month for unlimited processing." },
    { q: "Can agencies manage multiple models?", a: "Yes. Our Agency plan includes team seats, shared talent folders, and central billing for managing multiple talents." },
    { q: "How fast is the enhancement process?", a: "Most single-image enhancements complete in under 30 seconds. Batch processing times depend on volume." },
    { q: "Can I customize the enhancement level?", a: "Yes. Every preset has manual sliders for retouch strength, smoothing, contrast, warmth, sharpness, and more." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-b border-border last:border-0">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between py-5 text-left"
            >
                <span className="font-display text-base font-medium text-foreground pr-4">{q}</span>
                <ChevronDown className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {open && (
                <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="font-body text-sm text-muted-foreground pb-5 leading-relaxed"
                >
                    {a}
                </motion.p>
            )}
        </div>
    );
};

const FAQ = () => {
    return (
        <div className="min-h-screen">
            <Navbar />
            <section className="pt-32 pb-24 bg-gradient-cream">
                <div className="container mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <p className="font-body text-sm uppercase tracking-[0.2em] text-accent mb-4">FAQ</p>
                        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-foreground">
                            Frequently Asked <span className="italic">Questions</span>
                        </h1>
                    </motion.div>

                    <div className="max-w-2xl mx-auto bg-background rounded-lg shadow-soft p-8">
                        {faqs.map((faq) => (
                            <FAQItem key={faq.q} {...faq} />
                        ))}
                    </div>
                </div>
            </section>
            <Footer />
        </div>
    );
};

export default FAQ;
