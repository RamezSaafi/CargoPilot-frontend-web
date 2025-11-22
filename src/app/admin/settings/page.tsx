'use client';

import { useRef, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Lock, User, Camera, Shield } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { createClient } from '@/lib/supabase/client';

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-gray-500 mt-1">Gérez vos préférences et la sécurité de votre compte.</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="profile">Mon Profil</TabsTrigger>
          <TabsTrigger value="security">Sécurité</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileForm />
        </TabsContent>

        <TabsContent value="security">
          <ChangePasswordForm />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationsForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// --- COMPONENT: PROFILE FORM (Avatar + Details) ---
function ProfileForm() {
    const queryClient = useQueryClient();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const supabase = createClient();

    // 1. Get User ID
    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            if (data.session) setUserId(data.session.user.id);
        });
    }, []);

    // 2. Fetch Profile Data
    const { data: profile, isLoading } = useQuery({
        queryKey: ['user-profile', userId],
        queryFn: () => api.users.getById(userId!),
        enabled: !!userId,
    });

    const { register, handleSubmit, setValue } = useForm();

    // Populate form when profile loads
    useEffect(() => {
        if (profile) {
            setValue('fullName', profile.fullName);
            setValue('email', profile.email);
        }
    }, [profile, setValue]);

    // 3. Upload Avatar Mutation
    const uploadMutation = useMutation({
        mutationFn: (file: File) => api.users.uploadProfilePicture(file),
        onSuccess: () => {
            toast.success("Photo de profil mise à jour");
            queryClient.invalidateQueries({ queryKey: ['user-profile'] });
        },
        onError: () => toast.error("Erreur lors de l'upload"),
    });

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            uploadMutation.mutate(e.target.files[0]);
        }
    };

    // 4. Update Info Mutation
    const updateInfoMutation = useMutation({
        mutationFn: (data: any) => api.users.update(userId!, { fullName: data.fullName }),
        onSuccess: () => {
            toast.success("Informations mises à jour");
            queryClient.invalidateQueries({ queryKey: ['user-profile'] });
        }
    });

    if (isLoading) return <div>Chargement...</div>;

    return (
        <Card>
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
              <CardDescription>Mettez à jour votre photo et vos détails.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                
                {/* AVATAR UPLOAD SECTION */}
                <div className="flex flex-col items-center gap-4">
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <Avatar className="h-28 w-28 border-4 border-gray-100 group-hover:border-blue-100 transition-all">
                            <AvatarImage src={profile?.profilePictureUrl || ""} />
                            <AvatarFallback className="text-4xl bg-blue-600 text-white">
                                {profile?.fullName?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        
                        {/* Overlay with Camera Icon */}
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            {uploadMutation.isPending ? (
                                <Loader2 className="text-white h-8 w-8 animate-spin" />
                            ) : (
                                <Camera className="text-white h-8 w-8" />
                            )}
                        </div>
                        
                        {/* Hidden Input */}
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleFileSelect}
                        />
                    </div>
                    <p className="text-xs text-gray-500">Cliquez pour changer la photo</p>
                </div>

                {/* FORM SECTION */}
                <form onSubmit={handleSubmit((data) => updateInfoMutation.mutate(data))} className="space-y-4">
                    <div className="grid gap-2">
                        <Label>Nom complet</Label>
                        <Input {...register('fullName')} />
                    </div>
                    <div className="grid gap-2">
                        <Label>Email</Label>
                        <Input {...register('email')} disabled className="bg-gray-50 text-gray-500" />
                        <p className="text-xs text-gray-400">L'email ne peut pas être modifié.</p>
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={updateInfoMutation.isPending}>
                            {updateInfoMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Enregistrer les modifications
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

// ... Keep ChangePasswordForm and NotificationsForm as they were ...
function ChangePasswordForm() {
    const { register, handleSubmit, reset } = useForm();
    const mutation = useMutation({
        mutationFn: api.users.updateMyPassword,
        onSuccess: () => {
            toast.success("Mot de passe modifié");
            reset();
        },
        onError: (err: any) => toast.error("Erreur", { description: err.response?.data?.message })
    });

    const onSubmit = (data: any) => {
        if (data.newPassword !== data.confirmPassword) {
            toast.error("Les mots de passe ne correspondent pas");
            return;
        }
        mutation.mutate({ currentPassword: data.currentPassword, newPassword: data.newPassword });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Changer le mot de passe</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Mot de passe actuel</Label>
                        <Input type="password" {...register('currentPassword', { required: true })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Nouveau mot de passe</Label>
                            <Input type="password" {...register('newPassword', { required: true, minLength: 8 })} />
                        </div>
                        <div className="space-y-2">
                            <Label>Confirmer</Label>
                            <Input type="password" {...register('confirmPassword', { required: true })} />
                        </div>
                    </div>
                    <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={mutation.isPending}>Mettre à jour</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

function NotificationsForm() {
    return (
        <Card>
            <CardHeader>
              <CardTitle>Préférences de notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between space-x-2">
                    <div className="flex flex-col space-y-1">
                        <span className="font-medium">Alertes Incidents</span>
                        <span className="text-sm text-gray-500">Recevoir un email lorsqu'un chauffeur signale un problème.</span>
                    </div>
                    <Switch defaultChecked />
                </div>
                {/* ... other switches ... */}
            </CardContent>
        </Card>
    );
}