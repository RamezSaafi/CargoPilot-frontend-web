'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Truck, ShieldCheck } from 'lucide-react';

export default function NewUserSelectionPage() {
  return (
    <div className="max-w-5xl mx-auto py-12 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Ajouter un utilisateur</h1>
        <p className="text-gray-500 mt-2">Sélectionnez le type de compte que vous souhaitez créer.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        
        {/* Chauffeur Option */}
        <Link href="/admin/chauffeurs/new" className="group">
          <Card className="h-full p-10 flex flex-col items-center justify-center text-center bg-gray-200/50 hover:bg-white hover:shadow-xl hover:border-blue-200 transition-all duration-300 cursor-pointer border-2 border-transparent">
            <div className="h-24 w-24 rounded-full bg-blue-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Truck className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Chauffeur</h2>
            <div className="text-gray-600 space-y-1">
                <p>Accès à l'app mobile</p>
                <p>Reçoit des missions</p>
            </div>
          </Card>
        </Link>

        {/* Sous-Admin Option */}
        <Link href="/admin/users/new/admin" className="group">
          <Card className="h-full p-10 flex flex-col items-center justify-center text-center bg-gray-200/50 hover:bg-white hover:shadow-xl hover:border-blue-200 transition-all duration-300 cursor-pointer border-2 border-transparent">
             <div className="h-24 w-24 rounded-full bg-blue-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShieldCheck className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Sous Admin</h2>
             <div className="text-gray-600 space-y-1">
                <p>Accès à l'interface admin</p>
                <p>Peut gérer l'application</p>
            </div>
          </Card>
        </Link>

      </div>
    </div>
  );
}