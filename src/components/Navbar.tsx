"use client";
"use client";
"use client";
import Link from "next/link";
import { motion } from "framer-motion";

const Navbar = () => {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50"
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-6">
        <Link href="/">
          <img src="/modelpic-logo.jpg" alt="ModelPic Logo" className="h-7 w-auto object-contain" />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/features" className="font-body text-sm text-muted-foreground hover:text-foreground transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="font-body text-sm text-muted-foreground hover:text-foreground transition-colors">
            Pricing
          </Link>
          <Link href="/faq" className="font-body text-sm text-muted-foreground hover:text-foreground transition-colors">
            FAQ
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="font-body text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:block"
          >
            Sign In
          </Link>
          <Link
            href="/login?mode=signup"
            className="font-body text-sm font-medium bg-gradient-gold text-primary-foreground px-5 py-2 rounded-md shadow-gold hover:opacity-90 transition-opacity"
          >
            Start Free
          </Link>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
