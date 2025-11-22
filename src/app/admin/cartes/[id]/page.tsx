'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Fuel, Map, Loader2, Calendar, CreditCard, CheckCircle, Ban } from 'lucide-react';

export default function CarteDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const { data: carte, isLoading } = useQuery({
    queryKey: ['carte', id],
    queryFn: () => api.cartes.getById(id),
    enabled: !!id,
  });

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-600"/></div>;
  if (!carte) return <div>Carte introuvable</div>;

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-8">
      
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Informations de la carte</h1>
      </div>

      <Card className="bg-white shadow-sm border overflow-hidden">
        <CardContent className="p-10">
            <div className="flex flex-col md:flex-row gap-12 items-center justify-center">
                
                {/* Left: Info List */}
                <div className="flex-1 space-y-8 w-full md:w-auto">
                    
                    {/* Card Identity */}
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="p-3 bg-white rounded-md shadow-sm">
                            {carte.cardType === 'gazole' ? <Fuel className="h-8 w-8 text-gray-800" /> : <Map className="h-8 w-8 text-gray-800" />}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 capitalize">{carte.cardType} Card</h3>
                            <p className="text-gray-500 font-mono text-lg tracking-wider">{carte.cardNumber}</p>
                        </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 gap-6">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <div className="flex items-center gap-3 text-gray-600 font-medium">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-full">
                                    <Calendar className="h-4 w-4" />
                                </div>
                                Expiration
                            </div>
                            <span className="text-gray-900 font-semibold">
                                {carte.expirationDate ? new Date(carte.expirationDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}
                            </span>
                        </div>

                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <div className="flex items-center gap-3 text-gray-600 font-medium">
                                <div className="p-2 bg-purple-50 text-purple-600 rounded-full">
                                    <CheckCircle className="h-4 w-4" />
                                </div>
                                Statut
                            </div>
                            <Badge className={carte.status === 'Active' ? 'bg-green-600' : 'bg-red-500'}>
                                {carte.status}
                            </Badge>
                        </div>

                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <div className="flex items-center gap-3 text-gray-600 font-medium">
                                <div className="p-2 bg-gray-50 text-gray-600 rounded-full">
                                    <CreditCard className="h-4 w-4" />
                                </div>
                                Affectée à
                            </div>
                            <span className="text-gray-900 font-semibold">
                                {carte.chauffeur?.utilisateur.fullName || "Non assignée"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Right: Visual Card */}
                <div className="relative w-full md:w-96 h-56 bg-gradient-to-br from-gray-800 to-black rounded-2xl shadow-2xl text-white p-6 flex flex-col justify-between select-none transform transition-transform hover:scale-105 duration-500">
                    <div className="flex justify-between items-start">
                        <CreditCard className="h-10 w-10 opacity-80" />
                        <span className="font-bold text-lg tracking-widest uppercase opacity-60">CargoPilot</span>
                    </div>
                    
                    <div className="space-y-1">
                        <p className="text-xs text-gray-400 uppercase tracking-wider">Card Number</p>
                        <p className="font-mono text-2xl tracking-widest shadow-black drop-shadow-md">{carte.cardNumber}</p>
                    </div>

                    <div className="flex justify-between items-end">
                        <div>
                            <p className="text-xs text-gray-400 uppercase">Holder</p>
                            <p className="font-medium tracking-wide truncate max-w-[180px]">
                                {carte.chauffeur?.utilisateur.fullName || 'COMPANY CARD'}
                            </p>
                        </div>
                        <div className="flex flex-col items-end">
                            <p className="text-[10px] text-gray-400 uppercase">Expires</p>
                            <p className="font-bold">
                                {carte.expirationDate ? new Date(carte.expirationDate).toLocaleDateString('fr-FR', { month: '2-digit', year: '2-digit' }) : 'MM/YY'}
                            </p>
                        </div>
                    </div>

                    {/* Glass effect shine */}
                    <div className="absolute top-0 left-0 w-full h-full bg-white opacity-5 rounded-2xl pointer-events-none"></div>
                </div>

            </div>
        </CardContent>
      </Card>
    </div>
  );
}