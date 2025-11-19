import { Snowflake, Boxes, PackageCheck, Network } from 'lucide-react';

const ServiceCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300">
    <div className="flex items-center mb-4">
      <div className="text-blue-600 mr-4">{icon}</div>
      <h3 className="text-xl font-bold text-gray-800">{title}</h3>
    </div>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default function ServicesSection() {
  const services = [
    { icon: <Snowflake size={40} />, title: 'Transport Frigorifique', description: 'Nous assurons le transport de vos marchandises sensibles à la température.' },
    { icon: <Boxes size={40} />, title: 'Logistique & Distribution', description: 'Gestion complète de votre chaîne logistique, du stockage à la distribution.' },
    { icon: <PackageCheck size={40} />, title: 'Livraison Express Réfrigérée', description: 'Notre service express garantit l’arrivée de vos produits frais et surgelés.' },
    { icon: <Network size={40} />, title: 'Flotte Moderne & Connectée', description: 'Suivi en temps réel de vos livraisons grâce à notre flotte de véhicules.' },
  ];

  return (
    <section id="services" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">Nos Services</h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mt-4"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => <ServiceCard key={index} {...service} />)}
        </div>
      </div>
    </section>
  );
}