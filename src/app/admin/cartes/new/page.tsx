'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ArrowLeft, Loader2 } from 'lucide-react';

type CarteFormData = {
  cardNumber: string;
  cardType: 'gazole' | 'peage';
  status: boolean; // Form uses boolean for switch, API expects 'Active' | 'Inactive'
  chauffeurId: string; // Select returns string
  expirationDate?: string;
};

export default function NewCartePage() {
  const router = useRouter();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CarteFormData>({
    defaultValues: {
      cardType: 'gazole',
      status: true,
    }
  });

  // Fetch Chauffeurs for Dropdown
  const { data: chauffeurs } = useQuery({
    queryKey: ['chauffeurs-list'],
    queryFn: api.chauffeurs.listSimple,
  });

  const createMutation = useMutation({
    mutationFn: api.cartes.create,
    onSuccess: () => {
      toast.success('Carte ajoutée avec succès');
      router.push('/admin/cartes');
    },
    onError: (err: any) => toast.error("Erreur", { description: err.response?.data?.message }),
  });

  const onSubmit = (data: CarteFormData) => {
    createMutation.mutate({
      cardNumber: data.cardNumber,
      cardType: data.cardType,
      status: data.status ? 'Active' : 'Inactive',
      chauffeurId: data.chauffeurId ? parseInt(data.chauffeurId) : undefined,
      expirationDate: data.expirationDate,
    });
  };

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Ajouter une Carte</h1>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="text-lg">Informations générales</CardTitle>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="space-y-2">
                    <Label>Numéro de la carte</Label>
                    <Input {...register('cardNumber', { required: true })} placeholder="1234 5678 9012 3456" />
                    {errors.cardNumber && <span className="text-red-500 text-xs">Requis</span>}
                </div>

                <div className="space-y-2">
                    <Label>Date d'expiration</Label>
                    <Input type="date" {...register('expirationDate')} />
                </div>

                <div className="space-y-2">
                    <Label>Affectation (Chauffeur)</Label>
                    <Select onValueChange={(val) => setValue('chauffeurId', val)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un chauffeur" />
                        </SelectTrigger>
                        <SelectContent>
                            {chauffeurs?.map((c) => (
                                <SelectItem key={c.id} value={c.id.toString()}>
                                    {c.utilisateur.fullName} ({c.chauffeurCode})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-3">
                    <Label>Type de Carte</Label>
                    <RadioGroup 
                        defaultValue="gazole" 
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

                <div className="pt-4">
                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-11 text-base" disabled={createMutation.isPending}>
                        {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Ajouter une carte
                    </Button>
                </div>

            </form>
        </CardContent>
      </Card>
    </div>
  );
}