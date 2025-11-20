import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Logo from '@/components/ui/common/Logo';
import { MapPinOff, LayoutDashboard, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Decoration (Optional: adds depth) */}
      <div className="absolute inset-0 z-0 opacity-30">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-20 right-20 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="z-10 text-center max-w-lg w-full bg-white/80 backdrop-blur-sm p-10 rounded-2xl shadow-xl border border-white/50">
        
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Logo className="h-12 w-auto text-blue-700" />
        </div>

        {/* Icon & Error Number */}
        <div className="relative flex justify-center items-center mb-6">
          <h1 className="text-9xl font-black text-blue-50 select-none">404</h1>
          <div className="absolute bg-white p-3 rounded-full shadow-sm">
            <MapPinOff className="h-12 w-12 text-blue-600" />
          </div>
        </div>

        {/* Text Content */}
        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          Destination introuvable
        </h2>
        <p className="text-gray-500 mb-8">
          Désolé, la page que vous recherchez semble avoir été déplacée, supprimée, ou n'existe pas.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          
          {/* Primary Action: Go to Dashboard (Assuming most users are admins) */}
          <Button asChild className="bg-blue-700 hover:bg-blue-800 gap-2">
            <Link href="/admin/dashboard">
              <LayoutDashboard size={18} />
              Tableau de bord
            </Link>
          </Button>

          {/* Secondary Action: Go Home (Public) */}
          <Button asChild variant="outline" className="gap-2">
            <Link href="/">
              <Home size={18} />
              Accueil
            </Link>
          </Button>
          
        </div>
      </div>

      <div className="absolute bottom-8 text-xs text-gray-400">
        Error Code: 404 • CargoPilot System
      </div>
    </div>
  );
}