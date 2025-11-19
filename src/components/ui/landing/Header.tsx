import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Logo from '../common/Logo';

export default function Header() {
  const navLinks = [
    { name: 'Accueil', href: '/' },
    { name: 'À propos', href: '/#about' },
    { name: 'Services', href: '/#services' },
    { name: 'Contactez-nous', href: '#contact' },
  ];

  return (
    <header className="absolute top-0 left-0 w-full z-10">
      <div className="container mx-auto px-4 py-6 flex justify-between items-center">
        <Link href="/">
        <Logo className="w-48 h-auto text-white" />
        </Link>
        <nav className="hidden md:flex items-center space-x-8 text-white">
          {navLinks.map((link) => (
            <Link key={link.name} href={link.href} className="hover:text-gray-300 transition-colors">
              {link.name}
            </Link>
          ))}
        </nav>
        <Button asChild>
          <Link href="/login">Connexion</Link>
        </Button>
      </div>
    </header>
  );
}