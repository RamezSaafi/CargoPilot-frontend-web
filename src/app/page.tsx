import Header from '@/components/ui/landing/Header';
import HeroSection from '@/components/ui/landing/HeroSection';
import KeyFiguresSection from '@/components/ui/landing/KeyFiguresSection';
import ServicesSection from '@/components/ui/landing/ServicesSection';
import TrustSection from '@/components/ui/landing/TrustSection';
import CtaSection from '@/components/ui/landing/CtaSection';
import ContactForm from '@/components/ui/landing/ContactForm';
import DownloadAppSection from '@/components/ui/landing/DownloadAppSection';
import Footer from '@/components/ui/landing/Footer';

export default function LandingPage() {
  return (
    <main className="bg-white">
      <Header />
      <HeroSection />
      <KeyFiguresSection />
      <ServicesSection />
      <TrustSection />
      <CtaSection />

      <section id="contact" className="py-20 bg-gray-100">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">Contactez-nous</h2>
          <div className="max-w-xl mx-auto">
            <ContactForm />
          </div>
        </div>
      </section>
    
      <DownloadAppSection />
      <Footer />
    </main>
  );
}