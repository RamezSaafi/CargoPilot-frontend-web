import { Truck, Package, Star, Users } from 'lucide-react';

const StatCard = ({ icon, value, label }: { icon: React.ReactNode, value: string, label: string }) => (
  <div className="bg-white p-8 rounded-lg shadow-lg text-center flex flex-col items-center">
    <div className="bg-blue-100 text-blue-600 rounded-full p-4 mb-4">{icon}</div>
    <p className="text-4xl font-bold text-gray-800">{value}</p>
    <p className="text-gray-500 mt-2">{label}</p>
  </div>
);

export default function KeyFiguresSection() {
  const stats = [
    { icon: <Truck size={32} />, value: '+320', label: 'camions frigorifiques modernes' },
    { icon: <Package size={32} />, value: '+12 500', label: 'livraisons réussies' },
    { icon: <Star size={32} />, value: '+2 300', label: 'clients satisfaits' },
    { icon: <Users size={32} />, value: '+12 500', label: 'collaborateurs dévoués' },
  ];

  return (
    <section id="about" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">Quelques chiffres clés</h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mt-4"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => <StatCard key={index} {...stat} />)}
        </div>
      </div>
    </section>
  );
}