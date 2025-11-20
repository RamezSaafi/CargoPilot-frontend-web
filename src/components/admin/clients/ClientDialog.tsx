'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ClientListItem } from '@/lib/types/api.types'; // Using your types
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface ClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientToEdit?: ClientListItem | null;
}

// DTO matching your backend CreateClientDto
type ClientFormData = {
  companyName: string;
  email: string;
  contactName?: string;
  phoneNumber?: string;
  address?: string;
  status?: string;
};

export function ClientDialog({ open, onOpenChange, clientToEdit }: ClientDialogProps) {
  const queryClient = useQueryClient();
  
  // Initialize React Hook Form
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ClientFormData>();
  
  // Reset/Populate form when dialog opens or mode changes
  useEffect(() => {
    if (clientToEdit) {
      setValue('companyName', clientToEdit.companyName);
      setValue('email', clientToEdit.email);
      setValue('contactName', clientToEdit.contactName || '');
      setValue('phoneNumber', clientToEdit.phoneNumber || '');
      setValue('address', clientToEdit.address || '');
      setValue('status', clientToEdit.status || 'Active');
    } else {
      reset({
        companyName: '',
        email: '',
        contactName: '',
        phoneNumber: '',
        address: '',
        status: 'Active',
      });
    }
  }, [clientToEdit, open, reset, setValue]);

  // 1. Create Mutation
  const createMutation = useMutation({
    mutationFn: api.clients.create,
    onSuccess: () => {
      toast.success('Client créé', { description: 'Le client a été ajouté avec succès.' });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error('Erreur', { description: error.response?.data?.message || 'Une erreur est survenue.' });
    },
  });

  // 2. Update Mutation
  const updateMutation = useMutation({
    mutationFn: (data: ClientFormData) => api.clients.update(clientToEdit!.id, data),
    onSuccess: () => {
      toast.success('Client mis à jour');
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error('Erreur', { description: error.response?.data?.message });
    },
  });

  const onSubmit = (data: ClientFormData) => {
    if (clientToEdit) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{clientToEdit ? 'Modifier le client' : 'Ajouter un client'}</DialogTitle>
          <DialogDescription>
            Remplissez les informations ci-dessous. Cliquez sur sauvegarder une fois terminé.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="companyName" className="text-right">Entreprise *</Label>
            <div className="col-span-3">
              <Input id="companyName" {...register('companyName', { required: true })} />
              {errors.companyName && <span className="text-xs text-red-500">Requis</span>}
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">Email *</Label>
            <div className="col-span-3">
              <Input id="email" type="email" {...register('email', { required: true })} />
              {errors.email && <span className="text-xs text-red-500">Requis</span>}
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contactName" className="text-right">Contact</Label>
            <Input id="contactName" className="col-span-3" {...register('contactName')} placeholder="Nom du responsable" />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="phoneNumber" className="text-right">Téléphone</Label>
            <Input id="phoneNumber" className="col-span-3" {...register('phoneNumber')} />
          </div>

           <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="address" className="text-right">Adresse</Label>
            <Input id="address" className="col-span-3" {...register('address')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {clientToEdit ? 'Sauvegarder' : 'Créer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}