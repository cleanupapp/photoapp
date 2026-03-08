"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PricingSection from "@/components/landing/PricingSection";

const Pricing = () => {
    return (
        <div className="min-h-screen">
            <Navbar />
            <div className="pt-16">
                <PricingSection />
            </div>
            <Footer />
        </div>
    );
};

export default Pricing;
