import Link from "next/link";
import Logo from "../common/Logo";
import { Facebook, Instagram, Linkedin, MapPin, Phone, Mail } from "lucide-react";

const SocialLink = ({ href, icon }: { href: string; icon: React.ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="text-gray-400 hover:text-white transition-colors"
  >
    {icon}
  </a>
);

const ContactItem = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="flex items-center space-x-3 justify-center md:justify-start">
    <div className="text-blue-500">{icon}</div>
    <p className="text-gray-300">{text}</p>
  </div>
);

export default function Footer() {
  const navLinks = [
    { name: "Accueil", href: "/" },
    { name: "À propos", href: "/#about" },
    { name: "Services", href: "/#services" },
    { name: "Contactez-nous", href: "#contact" },
  ];

  const mapEmbedUrl =
    "https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d84005.1831523713!2d2.2908745575987255!3d48.855121656686!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1s123%20Rue%20de%20la%20Logistique%2C%20Paris!5e0!3m2!1sen!2stn!4v1758823308985!5m2!1sen!2stn";

  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 text-center sm:text-left">
          
          {/* Column 1 */}
          <div className="flex flex-col items-center sm:items-start space-y-4">
            <Logo className="w-40 h-auto text-white" />
            <p className="text-gray-400 max-w-xs">
              Votre partenaire de confiance pour une logistique moderne et efficace.
            </p>
            <div className="flex space-x-4 mt-4">
              <SocialLink href="https://facebook.com" icon={<Facebook />} />
              <SocialLink href="https://instagram.com" icon={<Instagram />} />
              <SocialLink href="https://linkedin.com" icon={<Linkedin />} />
            </div>
          </div>

          {/* Column 2 */}
          <div>
            <h3 className="text-xl font-bold mb-4">Navigation</h3>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-gray-300 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h3 className="text-xl font-bold mb-4">Contact</h3>
            <div className="space-y-3">
              <ContactItem icon={<MapPin size={20} />} text="123 Rue de la Logistique, 75000 Paris" />
              <ContactItem icon={<Phone size={20} />} text="+33 1 23 45 67 89" />
              <ContactItem icon={<Mail size={20} />} text="contact@cargopilot.com" />
            </div>
          </div>

          {/* Column 4: Responsive Map */}
          <div className="w-full h-56 sm:h-auto rounded-lg overflow-hidden">
            <iframe
              src={mapEmbedUrl}
              className="w-full h-full"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

        </div>

        <div className="border-t border-gray-700 mt-12 pt-6 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} CargoPilot. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
