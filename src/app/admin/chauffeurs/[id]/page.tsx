'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Phone, 
  Mail, 
  CreditCard, 
  Truck, 
  ShieldCheck,
  FileText,
  Loader2
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


// Helper component defined OUTSIDE the main component is fine
const InfoRow = ({ label, value, icon }: { label: string, value: string | React.ReactNode, icon?: React.ReactNode }) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
    <div className="flex items-center text-gray-500 text-sm gap-2">
      {icon}
      <span>{label}</span>
    </div>
    <div className="font-medium text-gray-900 text-sm text-right">{value || '-'}</div>
  </div>
);

export default function ChauffeurDetailsPage() {
  const params = useParams();
  const router = useRouter();
  // In Next.js Client Components, params.id can be string or string[]
  // We cast it safely here.
  const chauffeurId = Number(params.id);

  const { data: chauffeur, isLoading } = useQuery({
    queryKey: ['chauffeur', chauffeurId],
    queryFn: () => api.chauffeurs.getById(chauffeurId),
    enabled: !!chauffeurId && !isNaN(chauffeurId),
  });

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600"/>
    </div>
  );

  if (!chauffeur) return (
    <div className="p-8 text-center">
      <h2 className="text-xl font-bold text-gray-700">Chauffeur introuvable</h2>
      <Button onClick={() => router.back()} variant="outline" className="mt-4">Retour</Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center gap-6 bg-white p-6 rounded-xl shadow-sm border">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="h-24 w-24">
    <Avatar className="h-full w-full rounded-full border-4 border-white shadow-lg">
        <AvatarImage src={chauffeur.utilisateur.profilePictureUrl || ""} />
        <AvatarFallback className="bg-slate-200 text-4xl font-bold text-slate-500 uppercase">
            {chauffeur.utilisateur.fullName.charAt(0)}
        </AvatarFallback>
    </Avatar>
</div>
        <div className="h-24 w-24 rounded-full bg-slate-200 flex items-center justify-center text-4xl font-bold text-slate-500 uppercase">
          {chauffeur.utilisateur.fullName.charAt(0)}
        </div>

        <div className="text-center md:text-left flex-1">
          <h1 className="text-2xl font-bold text-gray-900 capitalize">{chauffeur.utilisateur.fullName}</h1>
          <p className="text-blue-600 font-medium">#{chauffeur.chauffeurCode}</p>
        </div>

        <Badge className={chauffeur.utilisateur.status === 'Actif' ? 'bg-green-500' : 'bg-gray-400'}>
            {chauffeur.utilisateur.status}
        </Badge>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Personal Info */}
        <Card>
            <CardHeader><CardTitle className="text-base">Informations Personnelles</CardTitle></CardHeader>
            <CardContent>
                <InfoRow icon={<Calendar className="h-4 w-4"/>} label="Date de naissance" value={chauffeur.birthDate ? new Date(chauffeur.birthDate).toLocaleDateString() : '-'} />
                <InfoRow icon={<MapPin className="h-4 w-4"/>} label="Adresse" value={chauffeur.address} />
                <InfoRow icon={<Mail className="h-4 w-4"/>} label="Email" value={chauffeur.utilisateur.email} />
            </CardContent>
        </Card>

        {/* Admin Info */}
        <Card>
            <CardHeader><CardTitle className="text-base">Informations Administratives</CardTitle></CardHeader>
            <CardContent>
                <InfoRow icon={<CreditCard className="h-4 w-4"/>} label="Permis" value={chauffeur.licenseNumber} />
                <InfoRow icon={<ShieldCheck className="h-4 w-4"/>} label="Catégorie" value={chauffeur.licenseCategory} />
                <InfoRow icon={<FileText className="h-4 w-4"/>} label="Visite Médicale" value={
                    chauffeur.medicalExamResult === 'Apte' 
                    ? <Badge variant="outline" className="border-green-500 text-green-600">Apte</Badge> 
                    : (chauffeur.medicalExamResult || 'Non renseigné')
                } />
            </CardContent>
        </Card>

        {/* Vehicle */}
        <Card>
            <CardHeader><CardTitle className="text-base">Véhicule Affecté</CardTitle></CardHeader>
            <CardContent>
                {chauffeur.currentVehicle ? (
                    <>
                        <InfoRow icon={<Truck className="h-4 w-4"/>} label="Modèle" value={chauffeur.currentVehicle.marque || 'Camion'} />
                        <InfoRow icon={<CreditCard className="h-4 w-4"/>} label="Immatriculation" value={chauffeur.currentVehicle.immatriculation} />
                        <div className="mt-4 p-3 bg-green-50 text-green-700 text-sm rounded-md text-center">
                            Actuellement en mission
                        </div>
                    </>
                ) : (
                    <div className="text-center text-gray-500 py-4">Aucun véhicule assigné</div>
                )}
            </CardContent>
        </Card>

         {/* Stats */}
         <Card>
            <CardHeader><CardTitle className="text-base">Performance</CardTitle></CardHeader>
            <CardContent>
                <InfoRow label="Infractions" value="0" />
                <InfoRow label="Note Performance" value={chauffeur.performance || "N/A"} />
            </CardContent>
        </Card>
      </div>

      {/* Missions List */}
      <div className="space-y-4">
         <h2 className="text-xl font-bold">Historique des missions</h2>
         <Card>
            <CardContent className="p-0">
                {chauffeur.missionsAsChauffeurDepart && chauffeur.missionsAsChauffeurDepart.length > 0 ? (
                    <div className="divide-y">
                        {chauffeur.missionsAsChauffeurDepart.map(mission => (
                            <div key={mission.id} className="flex justify-between items-center p-4 hover:bg-gray-50">
                                <div>
                                    <p className="font-medium">{mission.missionCode}</p>
                                    <p className="text-xs text-gray-500">{new Date(mission.createdAt || new Date()).toLocaleDateString()}</p>
                                </div>
                                <Badge variant="outline" className={
                                    mission.status === 'Termine' ? 'text-green-600 border-green-200' : 'text-blue-600 border-blue-200'
                                }>{mission.status}</Badge>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-8 text-center text-gray-500">Aucune mission récente</div>
                )}
            </CardContent>
         </Card>
      </div>
    </div>
  );
}