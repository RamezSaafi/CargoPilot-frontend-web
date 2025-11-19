export default function HeroSection() {
  return (
    <section className="relative h-screen flex items-center justify-center text-white text-center">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(/images/hero-truck.webp)' }}>
        <div className="absolute inset-0 bg-black opacity-60"></div>
      </div>
      <div className="relative z-10 px-4">
        <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight drop-shadow-lg">
          Simplifier vos livraisons, <br />
          optimiser vos trajets
        </h1>
        <p className="text-lg md:text-xl text-gray-200 mt-8 font-medium drop-shadow-md">
          Experts du transport réfrigéré & logistique moderne
        </p>
      </div>
    </section>
  );
}