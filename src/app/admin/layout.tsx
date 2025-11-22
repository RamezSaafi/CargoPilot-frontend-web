'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { api } from '@/lib/api';
// Removed Logo and ModeToggle imports
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  Package, 
  Briefcase, 
  CreditCard, 
  Mail,
  UserCog,
  Settings, 
  LogOut,
  Bell,
  User as UserIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace('/login');
      } else {
        setUserId(session.user.id);
      }
    };
    checkUser();
  }, [router, supabase]);

  const { data: userProfile } = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => api.users.getById(userId!),
    enabled: !!userId,
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.info('Déconnecté', { description: 'À bientôt !' });
    router.replace('/login');
  };

  if (!userId) return <div className="h-screen flex items-center justify-center bg-white text-gray-500">Chargement...</div>;

  return (
    <div className="flex h-screen bg-gray-50">
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-slate-900 text-white hidden md:flex flex-col shadow-2xl z-20 border-r border-slate-800">
        
        {/* --- TOP SECTION: Large Centered Profile --- */}
        <div className="relative flex flex-col items-center justify-center p-8 border-b border-slate-800 bg-slate-950/50">
          
          {/* Notification Bell (Absolute Top Right) */}
          <div className="absolute top-4 right-4">
      <Button 
        variant="ghost" 
        size="icon" 
        className="text-slate-400 hover:text-white hover:bg-slate-800 relative h-10 w-10" // Increased from h-8 w-8
      >
        <Bell size={22} /> {/* Increased from 18 */}
        <span className="absolute top-2 right-2.5 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>
      </Button>
  </div>

  {/* Big Avatar */}
  <Avatar className="h-24 w-24 border-4 border-blue-600 shadow-xl mb-4">
    {/* Dynamically load the user profile picture if it exists */}
    <AvatarImage src={userProfile?.profilePictureUrl || ""} alt={userProfile?.fullName} />
    <AvatarFallback className="bg-slate-800 text-white text-3xl font-bold">
      {userProfile?.fullName?.charAt(0).toUpperCase() || <UserIcon size={32} />}
    </AvatarFallback>
  </Avatar>

          {/* Welcome Text */}
          <div className="text-center">
            <span className="text-xs text-blue-400 font-bold uppercase tracking-widest mb-1 block">
              Bienvenue
            </span>
            <h3 className="text-lg font-bold text-white truncate max-w-[200px]" title={userProfile?.fullName}>
              {userProfile?.fullName || 'Administrateur'}
            </h3>
          </div>
        </div>

        {/* --- NAVIGATION --- */}
        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1 scrollbar-hide">
            <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Gestion</p>
            <SidebarLink href="/admin/dashboard" icon={<LayoutDashboard size={20} />} label="Tableau de bord" active={pathname === '/admin/dashboard'} />
            <SidebarLink href="/admin/missions" icon={<Package size={20} />} label="Missions" active={pathname.startsWith('/admin/missions')} />
            
            <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 mt-6">Ressources</p>
            <SidebarLink href="/admin/vehicules" icon={<Truck size={20} />} label="Véhicules & Flotte" active={pathname.startsWith('/admin/vehicules')} />
            <SidebarLink href="/admin/chauffeurs" icon={<Users size={20} />} label="Chauffeurs" active={pathname.startsWith('/admin/chauffeurs')} />
            <SidebarLink href="/admin/clients" icon={<Briefcase size={20} />} label="Clients" active={pathname.startsWith('/admin/clients')} />
            
            <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 mt-6">Administration</p>
            <SidebarLink href="/admin/cartes" icon={<CreditCard size={20} />} label="Cartes Carburant" active={pathname.startsWith('/admin/cartes')} />
            <SidebarLink href="/admin/users" icon={<UserCog size={20} />} label="Utilisateurs" active={pathname.startsWith('/admin/users')} />
            <SidebarLink href="/admin/contact" icon={<Mail size={20} />} label="Messages" active={pathname.startsWith('/admin/contact')} />
        </div>

        {/* --- FOOTER --- */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/30 space-y-1">
          <SidebarLink href="/admin/settings" icon={<Settings size={20} />} label="Paramètres" active={pathname.startsWith('/admin/settings')} />
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 text-red-400 hover:bg-red-950/30 hover:text-red-300"
          >
            <LogOut size={20} />
            <span className="font-medium text-sm">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 md:p-8 scroll-smooth">
          {children}
        </div>
      </main>
    </div>
  );
}

// Helper for links
const SidebarLink = ({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string, active?: boolean }) => (
  <Link 
    href={href} 
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium text-sm">{label}</span>
  </Link>
);