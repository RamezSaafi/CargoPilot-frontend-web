'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2, Save, Lock, User, Mail, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

type AdminFormData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  // Removed phone and role fields as per instructions/backend capabilities for User table
};

export default function NewAdminPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<AdminFormData>();

  const createMutation = useMutation({
    mutationFn: api.users.createSousAdmin,
    onSuccess: () => {
      toast.success('Sous-admin créé avec succès', { description: 'Un email de confirmation a été envoyé.' });
      router.push('/admin/users');
    },
    onError: (error: any) => {
      toast.error('Erreur', { description: error.response?.data?.message || 'Impossible de créer le compte.' });
    }
  });

  const onSubmit = (data: AdminFormData) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Erreur', { description: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    createMutation.mutate({
        fullName: data.fullName,
        email: data.email,
        password: data.password
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Ajouter un sous-admin</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          
          {/* Form Side */}
          <div className="md:col-span-3">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Basic Info */}
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Nom et Prénom</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <Input {...register('fullName', { required: true })} className="pl-10" placeholder="Jean Dupont" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Adresse e-mail</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <Input type="email" {...register('email', { required: true })} className="pl-10" placeholder="jean@admin.com" />
                        </div>
                    </div>
                </div>

                {/* Security */}
                <div className="space-y-4 bg-gray-50 p-6 rounded-xl border border-gray-100">
                    <h3 className="font-medium text-gray-900">Sécurité</h3>
                    
                    <div className="space-y-2">
                        <Label>Mot de passe</Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <Input type="password" {...register('password', { required: true, minLength: 8 })} className="pl-10 bg-white" placeholder="••••••••" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Confirmer mot de passe</Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <Input type="password" {...register('confirmPassword', { required: true })} className="pl-10 bg-white" placeholder="••••••••" />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <Button type="submit" size="lg" className="bg-emerald-600 hover:bg-emerald-700 w-full md:w-auto" disabled={createMutation.isPending}>
                        {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Save className="mr-2 h-4 w-4" />
                        Enregistrer le sous-admin
                    </Button>
                </div>
            </form>
          </div>

          {/* Illustration Side (Right) */}
          <div className="md:col-span-2 hidden md:flex flex-col justify-center items-center">
             <div className="bg-blue-50 rounded-full p-10 mb-4">
                <ShieldCheck className="h-32 w-32 text-blue-500" />
             </div>
             <h3 className="text-lg font-bold text-gray-800">Sécurité Admin</h3>
             <p className="text-center text-gray-500 text-sm mt-2 px-4">
                 Un sous-admin aura accès au tableau de bord pour gérer les utilisateurs, les véhicules et les missions.
             </p>
          </div>

      </div>
    </div>
  );
}