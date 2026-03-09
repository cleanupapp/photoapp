"use client";
"use client";
"use client";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <h3 className="font-display text-xl font-semibold mb-4">ModelPic</h3>
            <p className="font-body text-sm text-primary-foreground/60 leading-relaxed">
              AI-powered photo enhancement for models, agencies, and creators who demand advert-ready quality.
            </p>
          </div>

          <div>
            <h4 className="font-body text-sm font-semibold uppercase tracking-wider mb-4 text-primary-foreground/80">Product</h4>
            <ul className="space-y-2">
              {["Features", "Pricing", "Before & After", "FAQ"].map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}`} className="font-body text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-body text-sm font-semibold uppercase tracking-wider mb-4 text-primary-foreground/80">For</h4>
            <ul className="space-y-2">
              {["Models", "Agencies", "Photographers", "Influencers"].map((item) => (
                <li key={item}>
                  <span className="font-body text-sm text-primary-foreground/50">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-body text-sm font-semibold uppercase tracking-wider mb-4 text-primary-foreground/80">Legal</h4>
            <ul className="space-y-2">
              {["Privacy Policy", "Terms of Service", "Contact"].map((item) => (
                <li key={item}>
                  <span className="font-body text-sm text-primary-foreground/50">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 text-center">
          <p className="font-body text-xs text-primary-foreground/40">
            © {new Date().getFullYear()} ModelPic. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
