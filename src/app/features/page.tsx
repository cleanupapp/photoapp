import FeaturesSection from "@/components/landing/FeaturesSection";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function FeaturesPage() {
    return (
        <main className="min-h-screen bg-background flex flex-col pt-16">
            <Navbar />
            <div className="flex-grow pb-24">
                <div className="pt-20 pb-8 px-6 text-center">
                    <h1 className="font-display text-4xl md:text-5xl font-semibold mb-6">Our Features</h1>
                    <p className="font-body text-lg text-muted-foreground max-w-2xl mx-auto">
                        Discover how ModelPic uses advanced AI to instantly transform your casual photos into flawless studio-quality imagery without losing your unique identity.
                    </p>
                </div>
                <FeaturesSection />
            </div>
            <Footer />
        </main>
    );
}
