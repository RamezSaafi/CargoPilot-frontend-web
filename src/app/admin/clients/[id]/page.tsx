'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Truck, 
  Loader2 
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ClientDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = Number(params.id);

  // 1. Fetch Client Detail
  const { data: client, isLoading, error } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => api.clients.getById(clientId),
    enabled: !!clientId, // Only fetch if we have an ID
  });

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <p className="text-red-500 font-medium">Erreur serveur.</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Retour
        </Button>
      </div>
    );
  }

  // Helper for status badge colors
  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'Success': return 'bg-green-500 hover:bg-green-600';
      case 'Processing': return 'bg-yellow-500 hover:bg-yellow-600';
      case 'Failed': return 'bg-red-500 hover:bg-red-600';
      default: return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{client.companyName}</h1>
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <Badge className={getStatusColor(client.status)}>
              {client.status || 'Inconnu'}
            </Badge>
            <span>• Client depuis {new Date(client.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Top Grid: Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Contact Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contact Principal</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">{client.contactName || 'N/A'}</div>
            <div className="space-y-1 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <Mail className="h-3 w-3" /> {client.email}
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3 w-3" /> {client.phoneNumber || 'N/A'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Localisation</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold mb-2">Siège Social</div>
            <p className="text-sm text-gray-500 leading-relaxed">
              {client.address || 'Aucune adresse enregistrée'}
            </p>
          </CardContent>
        </Card>

        {/* Stats Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Missions Totales</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-600">
              {client.missions.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Missions réalisées avec CargoPilot
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section: Missions History Table */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Historique des Missions</h2>
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code Mission</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Départ</TableHead>
                <TableHead>Chauffeur</TableHead>
                <TableHead>Véhicule</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {client.missions.length > 0 ? (
                client.missions.map((mission) => (
                  <TableRow key={mission.id}>
                    <TableCell className="font-medium">{mission.missionCode}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        mission.status === 'Termine' ? 'border-green-500 text-green-600 bg-green-50' :
                        mission.status === 'En_cours' ? 'border-blue-500 text-blue-600 bg-blue-50' :
                        'border-gray-300 text-gray-600'
                      }>
                        {mission.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        {mission.dateDepart ? new Date(mission.dateDepart).toLocaleDateString() : '-'}
                      </div>
                    </TableCell>
                    <TableCell>{mission.chauffeurDepart?.utilisateur.fullName || '-'}</TableCell>
                    <TableCell>{mission.vehiculeDepart?.immatriculation || '-'}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-gray-500">
                    Aucune mission trouvée pour ce client.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}