'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, Save } from 'lucide-react';

type ChauffeurFormData = {
  firstName: string;
  lastName: string;
  birthDate: string;
  address: string;
  phone: string;
  licenseNumber: string;
  licenseCategory: string;
  email: string;
  password: string;
  confirmPassword: string;
  activerAccesMobile: boolean;
  chauffeurCode: string;
};

export default function NewChauffeurPage() {
  const router = useRouter();
  
  // FIX: Destructure setValue here
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ChauffeurFormData>({
    defaultValues: {
      activerAccesMobile: true,
      chauffeurCode: `CH-${Math.floor(Math.random() * 10000)}`
    }
  });

  const createMutation = useMutation({
    mutationFn: api.chauffeurs.create,
    onSuccess: () => {
      toast.success('Chauffeur créé avec succès', { description: 'Un email de bienvenue a été envoyé.' });
      router.push('/admin/chauffeurs');
    },
    onError: (error: any) => {
      toast.error('Erreur', { description: error.response?.data?.message || 'Impossible de créer le chauffeur.' });
    }
  });

  const onSubmit = (data: ChauffeurFormData) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Erreur', { description: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    const apiPayload = {
      fullName: `${data.firstName} ${data.lastName}`,
      email: data.email,
      password: data.password,
      chauffeurCode: data.chauffeurCode,
      birthDate: data.birthDate,
      licenseNumber: data.licenseNumber,
      address: data.address,
      phoneNumber: data.phone,
      licenseCategory: data.licenseCategory,
      activerAccesMobile: data.activerAccesMobile,
    };

    createMutation.mutate(apiPayload);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Ajouter un chauffeur</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* General Info */}
          <Card>
            <CardHeader><CardTitle className="text-base">Informations générales</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input {...register('lastName', { required: true })} placeholder="Dupont" />
                </div>
                <div className="space-y-2">
                  <Label>Prénom</Label>
                  <Input {...register('firstName', { required: true })} placeholder="Jean" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Date de naissance</Label>
                <Input type="date" {...register('birthDate')} />
              </div>
              <div className="space-y-2">
                <Label>Adresse complète</Label>
                <Input {...register('address')} placeholder="123 Rue..." />
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input {...register('phone')} placeholder="+33 6..." />
              </div>
            </CardContent>
          </Card>

          {/* Admin Info */}
          <Card>
            <CardHeader><CardTitle className="text-base">Informations administratives</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                 <Label>Code Chauffeur (Auto)</Label>
                 <Input {...register('chauffeurCode')} readOnly className="bg-gray-50" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Numéro de permis</Label>
                  <Input {...register('licenseNumber')} />
                </div>
                <div className="space-y-2">
                  <Label>Catégorie</Label>
                  <Input {...register('licenseCategory')} placeholder="C, CE..." />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Auth & Access */}
        <Card className="border-blue-100 bg-blue-50/30">
          <CardHeader><CardTitle className="text-base text-blue-900">Email de connexion & Accès</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" {...register('email', { required: true })} placeholder="chauffeur@cargopilot.com" className="bg-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Mot de passe</Label>
                    <Input type="password" {...register('password', { required: true, minLength: 6 })} className="bg-white" />
                  </div>
                   <div className="space-y-2">
                    <Label>Confirmer</Label>
                    <Input type="password" {...register('confirmPassword', { required: true })} className="bg-white" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center items-center p-6 bg-white rounded-lg border border-blue-100">
                 <div className="text-center space-y-2 mb-4">
                    <h4 className="font-medium text-gray-900">Accès Mobile</h4>
                    <p className="text-sm text-gray-500">Autoriser ce chauffeur à se connecter à l'application mobile ?</p>
                 </div>
                 <div className="flex items-center gap-2">
                    <Label htmlFor="mobile-access">Refuser</Label>
                    {/* FIX: Use setValue instead of require() */}
                    <Switch 
                      id="mobile-access" 
                      checked={watch('activerAccesMobile')}
                      onCheckedChange={(checked) => setValue('activerAccesMobile', checked)}
                    />
                    <Label htmlFor="mobile-access">Autoriser</Label>
                 </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg" className="bg-emerald-600 hover:bg-emerald-700" disabled={createMutation.isPending}>
            {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            Enregistrer le chauffeur
          </Button>
        </div>
      </form>
    </div>
  );
}