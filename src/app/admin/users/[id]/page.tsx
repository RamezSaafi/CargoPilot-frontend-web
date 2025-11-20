'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Loader2, 
  Save, 
  User, 
  Mail, 
  Shield, 
  Truck,
  Ban,
  CheckCircle
} from 'lucide-react';

type UserFormData = {
  fullName: string;
  email: string;
};

export default function EditUserPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;
  const queryClient = useQueryClient();

  // 1. Fetch User Data
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => api.users.getById(userId),
    enabled: !!userId,
  });

  const { register, handleSubmit, setValue, formState: { isDirty } } = useForm<UserFormData>();

  // Populate form when data loads
  useEffect(() => {
    if (user) {
      setValue('fullName', user.fullName);
      setValue('email', user.email);
    }
  }, [user, setValue]);

  // 2. Update Details Mutation
  const updateMutation = useMutation({
    mutationFn: (data: UserFormData) => api.users.update(userId, data),
    onSuccess: () => {
      toast.success('Utilisateur mis à jour');
      queryClient.invalidateQueries({ queryKey: ['user', userId] });
    },
    onError: (err: any) => toast.error("Erreur", { description: err.response?.data?.message || "Mise à jour échouée" }),
  });

  // 3. Toggle Status Mutation (Désactiver/Activer)
  const statusMutation = useMutation({
    mutationFn: (status: 'Actif' | 'Inactif') => api.users.updateStatus(userId, { status }),
    onSuccess: (data) => {
      toast.success(`Utilisateur ${data.status === 'Actif' ? 'activé' : 'désactivé'}`);
      queryClient.invalidateQueries({ queryKey: ['user', userId] });
    },
  });

  const onSubmit = (data: UserFormData) => {
    updateMutation.mutate(data);
  };

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-600"/></div>;
  if (error || !user) return <div className="p-8 text-center">Utilisateur introuvable</div>;

  const isChauffeur = user.userType === 'Chauffeur';

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    {isChauffeur ? 'Détail Chauffeur' : 'Modifier Sous-Admin'}
                </h1>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    ID: <span className="font-mono text-xs bg-gray-100 px-1 rounded">{user.id}</span>
                </div>
            </div>
        </div>
        
        <div className="flex gap-2">
            {/* Status Button */}
            {user.status === 'Actif' ? (
                <Button 
                    variant="destructive" 
                    onClick={() => statusMutation.mutate('Inactif')}
                    disabled={statusMutation.isPending}
                >
                    <Ban className="mr-2 h-4 w-4" /> Désactiver le compte
                </Button>
            ) : (
                <Button 
                    className="bg-green-600 hover:bg-green-700" 
                    onClick={() => statusMutation.mutate('Actif')}
                    disabled={statusMutation.isPending}
                >
                    <CheckCircle className="mr-2 h-4 w-4" /> Activer le compte
                </Button>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left: Avatar & Role Card */}
        <Card className="md:col-span-1">
            <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
                <div className={`h-24 w-24 rounded-full flex items-center justify-center text-4xl font-bold text-white ${isChauffeur ? 'bg-blue-500' : 'bg-purple-500'}`}>
                    {user.fullName.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h2 className="font-bold text-lg">{user.fullName}</h2>
                    <p className="text-gray-500 text-sm">{user.email}</p>
                </div>
                <Badge variant={isChauffeur ? 'outline' : 'default'} className="px-3 py-1">
                    {isChauffeur ? <Truck className="mr-2 h-3 w-3" /> : <Shield className="mr-2 h-3 w-3" />}
                    {user.userType}
                </Badge>
                <Badge className={user.status === 'Actif' ? 'bg-green-500' : 'bg-gray-500'}>
                    {user.status}
                </Badge>

                {isChauffeur && (
                    <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700 border border-blue-100 mt-4">
                        Pour modifier les informations détaillées de ce chauffeur (Permis, Véhicule...), veuillez utiliser le module <b>Chauffeurs</b>.
                    </div>
                )}
            </CardContent>
        </Card>

        {/* Right: Edit Form */}
        <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle>Informations du compte</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Nom complet</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <Input 
                                {...register('fullName')} 
                                className="pl-10" 
                                // Disable name editing for chauffeurs here, redirect them to chauffeur module conceptually
                                disabled={isChauffeur || updateMutation.isPending} 
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Adresse Email</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <Input 
                                {...register('email')} 
                                className="pl-10" 
                                disabled={true} // Email usually shouldn't be changed easily as it's the ID
                                title="L'email ne peut pas être modifié directement."
                            />
                        </div>
                    </div>

                    {!isChauffeur && (
                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={!isDirty || updateMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
                                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                <Save className="mr-2 h-4 w-4" /> Enregistrer les modifications
                            </Button>
                        </div>
                    )}
                </form>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}