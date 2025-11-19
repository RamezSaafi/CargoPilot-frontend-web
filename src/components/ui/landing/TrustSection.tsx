import Image from 'next/image';

interface TrustItemProps {
  imageUrl: string;
  title: string;
  className?: string;
}

const TrustItem = ({ imageUrl, title, className = '' }: TrustItemProps) => (
  <div
    className={`relative w-full h-48 md:h-64 lg:h-80 rounded-lg overflow-hidden group ${className}`}
  >
    <Image
      src={imageUrl}
      alt={title}
      fill
      className="object-cover group-hover:scale-105 transition-transform duration-300 ease-in-out"
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    />
    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-opacity duration-300"></div>
    <div className="absolute bottom-0 left-0 p-6">
      <h3 className="text-white text-2xl font-bold drop-shadow-md">{title}</h3>
    </div>
  </div>
);

export default function TrustSection() {
  const trustItems = [
    {
      imageUrl: '/images/operational-flexibility.webp',
      title: 'Flexibilité opérationnelle',
      className: 'lg:col-span-2',
    },
    {
      imageUrl: '/images/experienced-team.webp',
      title: 'Équipe formée & expérimentée',
      className: 'lg:col-span-2',
    },
    {
      imageUrl: '/images/max-security.webp',
      title: 'Sécurité maximale',
      className: 'lg:col-span-1',
    },
    {
      imageUrl: '/images/reactivity.webp',
      title: 'Réactivité & ponctualité',
      className: 'lg:col-span-2',
    },
    {
      imageUrl: '/images/cold-chain.webp',
      title: 'Maîtrise de la chaîne du froid',
      className: 'lg:col-span-1',
    },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
            Pourquoi nous faire confiance ?
          </h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mt-4" />
        </div>

        {/* Grid of Trust Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustItems.map((item, index) => (
            <TrustItem key={index} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}
