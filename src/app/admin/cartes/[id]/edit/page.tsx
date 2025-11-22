'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ArrowLeft, Loader2, Save } from 'lucide-react';

type CarteFormData = {
  cardNumber: string;
  cardType: 'gazole' | 'peage';
  status: boolean;
  chauffeurId: string; 
  expirationDate?: string;
};

export default function EditCartePage() {
  const router = useRouter();
  const params = useParams();
  const carteId = Number(params.id);
  const queryClient = useQueryClient();
  
  // NEW: Local state to delay rendering until the form is fully populated
  const [isFormReady, setIsFormReady] = useState(false);

  // 1. Fetch Data
  const { data: carte, isLoading: isLoadingCarte } = useQuery({
    queryKey: ['carte', carteId],
    queryFn: () => api.cartes.getById(carteId),
    enabled: !!carteId,
  });

  const { data: chauffeurs, isLoading: isLoadingChauffeurs } = useQuery({
    queryKey: ['chauffeurs-list'],
    queryFn: api.chauffeurs.listSimple,
  });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<CarteFormData>({
    defaultValues: {
      chauffeurId: 'unassigned',
      status: true,
      cardType: 'gazole'
    }
  });

  // 2. Populate Form - Only runs when BOTH carte and chauffeurs are loaded
  useEffect(() => {
    if (carte && chauffeurs) {
      
      // Determine the ID string safely
      const currentChauffeurId = carte.chauffeur?.id ? String(carte.chauffeur.id) : 'unassigned';

      reset({
        cardNumber: carte.cardNumber,
        cardType: carte.cardType,
        status: carte.status === 'Active',
        chauffeurId: currentChauffeurId,
        expirationDate: carte.expirationDate 
          ? new Date(carte.expirationDate).toISOString().split('T')[0] 
          : undefined,
      });

      // Signal that the form is ready to be shown
      setIsFormReady(true);
    }
  }, [carte, chauffeurs, reset]);

  // 3. Update Mutation
  const updateMutation = useMutation({
    mutationFn: (data: any) => api.cartes.update(carteId, data),
    onSuccess: () => {
      toast.success('Carte mise à jour avec succès');
      queryClient.invalidateQueries({ queryKey: ['cartes'] });
      queryClient.invalidateQueries({ queryKey: ['carte', carteId] });
      router.push('/admin/cartes');
    },
    onError: (err: any) => toast.error("Erreur", { description: err.response?.data?.message }),
  });

  const onSubmit = (data: CarteFormData) => {
    updateMutation.mutate({
      cardNumber: data.cardNumber,
      cardType: data.cardType,
      status: data.status ? 'Active' : 'Inactive',
      expirationDate: data.expirationDate,
      chauffeurId: data.chauffeurId === 'unassigned' ? null : parseInt(data.chauffeurId), 
    });
  };

  // FIX: Show Loader until API is done AND form is reset (isFormReady)
  if (isLoadingCarte || isLoadingChauffeurs || !isFormReady) {
    return (
      <div className="flex flex-col h-[50vh] items-center justify-center text-blue-600 gap-4">
        <Loader2 className="h-10 w-10 animate-spin" />
        <p className="text-sm text-gray-500 font-medium">Chargement des données...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-6">
      
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Modifier la Carte</h1>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="text-lg">Informations générales</CardTitle>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="space-y-2">
                    <Label>Numéro de la carte</Label>
                    <Input {...register('cardNumber', { required: true })} placeholder="1234..." />
                    {errors.cardNumber && <span className="text-red-500 text-xs">Requis</span>}
                </div>

                <div className="space-y-2">
                    <Label>Date d'expiration</Label>
                    <Input type="date" {...register('expirationDate')} />
                </div>

                <div className="space-y-2">
                    <Label>Affectation (Chauffeur)</Label>
                    {/* The key prop forces a re-render when the ID changes, ensuring the UI matches the internal value */}
                    <Select 
                        key={watch('chauffeurId')} 
                        value={watch('chauffeurId')} 
                        onValueChange={(val) => setValue('chauffeurId', val)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un chauffeur" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="unassigned">-- Non Assignée --</SelectItem>
                            {chauffeurs?.map((c) => (
                                <SelectItem key={c.id} value={c.id.toString()}>
                                    {c.utilisateur.fullName} ({c.chauffeurCode})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">Sélectionnez "Non Assignée" pour retirer la carte du chauffeur actuel.</p>
                </div>

                <div className="space-y-3">
                    <Label>Type de Carte</Label>
                    <RadioGroup 
                        value={watch('cardType')}
                        className="flex gap-6"
                        onValueChange={(val: 'gazole' | 'peage') => setValue('cardType', val)}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="gazole" id="r1" />
                            <Label htmlFor="r1">Gazole</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="peage" id="r2" />
                            <Label htmlFor="r2">Péage</Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="flex items-center gap-4 pt-2">
                    <Label>Statut</Label>
                    <div className="flex items-center gap-2">
                        <span className={`text-sm ${!watch('status') ? 'text-red-500 font-medium' : 'text-gray-400'}`}>Inactive</span>
                        <Switch 
                            checked={watch('status')}
                            onCheckedChange={(chk) => setValue('status', chk)}
                        />
                        <span className={`text-sm ${watch('status') ? 'text-green-600 font-medium' : 'text-gray-400'}`}>Active</span>
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={updateMutation.isPending}>
                        {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Save className="mr-2 h-4 w-4" />
                        Enregistrer les modifications
                    </Button>
                </div>

            </form>
        </CardContent>
      </Card>
    </div>
  );
}