import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CtaSection() {
  return (
    <section className="bg-blue-700 text-white">
      <div className="container mx-auto px-4 py-20 text-center">
        {/* CORRECTED HEADLINE */}
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Optimisez votre logistique dès aujourd'hui
        </h2>
        
        {/* CORRECTED PARAGRAPH TEXT */}
        <p className="text-lg text-blue-100 max-w-3xl mx-auto mb-8">
          Souhaitez-vous un suivi plus performant de vos transports? Rejoignez les entreprises qui nous font confiance pour booster leur performance et leur logistique.
        </p>
        
        <Button asChild size="lg" variant="secondary">
          <Link href="#contact">Contactez un expert</Link>
        </Button>
      </div>
    </section>
  );
}