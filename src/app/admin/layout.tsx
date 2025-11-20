'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client'; // <--- USE NEW CLIENT
import Logo from '@/components/ui/common/Logo';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  LogOut, 
  Package, 
  Briefcase, 
  CreditCard, 
  Mail,
  UserCog
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  
  // Initialize the new Supabase client
  const supabase = createClient();

  // Route Protection
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace('/login');
      } else {
        setIsLoading(false);
      }
    };
    checkUser();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.info('Déconnecté', { description: 'À bientôt !' });
    router.replace('/login');
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100 text-gray-500">
        Chargement de l'espace admin...
      </div>
    );
  }

  // ... The rest of the JSX remains exactly the same ...
  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-slate-900 text-white hidden md:flex flex-col shadow-xl z-20">
        <div className="p-6 flex justify-center border-b border-slate-800">
          <Link href="/admin/dashboard">
            <Logo className="w-32 h-auto text-white" />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Gestion</p>
            <SidebarLink href="/admin/dashboard" icon={<LayoutDashboard size={20} />} label="Tableau de bord" active={pathname === '/admin/dashboard'} />
            <SidebarLink href="/admin/missions" icon={<Package size={20} />} label="Missions" active={pathname.startsWith('/admin/missions')} />
            
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-6">Ressources</p>
            <SidebarLink href="/admin/vehicules" icon={<Truck size={20} />} label="Véhicules & Flotte" active={pathname.startsWith('/admin/vehicules')} />
            <SidebarLink href="/admin/chauffeurs" icon={<Users size={20} />} label="Chauffeurs" active={pathname.startsWith('/admin/chauffeurs')} />
            <SidebarLink href="/admin/clients" icon={<Briefcase size={20} />} label="Clients" active={pathname.startsWith('/admin/clients')} />
            
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-6">Administration</p>
            <SidebarLink href="/admin/cartes" icon={<CreditCard size={20} />} label="Cartes Carburant" active={pathname.startsWith('/admin/cartes')} />
            <SidebarLink href="/admin/users" icon={<UserCog size={20} />} label="Utilisateurs" active={pathname.startsWith('/admin/users')} />
            <SidebarLink href="/admin/contact" icon={<Mail size={20} />} label="Messages" active={pathname.startsWith('/admin/contact')} />
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-slate-800 transition-colors" 
            onClick={handleLogout}
          >
            <LogOut size={20} className="mr-2" /> 
            Déconnexion
          </Button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 md:p-8 scroll-smooth">
          {children}
        </div>
      </main>
    </div>
  );
}

const SidebarLink = ({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string, active?: boolean }) => (
  <Link 
    href={href} 
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-blue-700 text-white shadow-md' 
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium text-sm">{label}</span>
  </Link>
);