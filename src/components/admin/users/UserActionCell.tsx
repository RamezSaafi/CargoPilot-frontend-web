'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { UserListItem } from '@/lib/types/api.types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Pencil, Ban, CheckCircle, Eye, Loader2 } from 'lucide-react';

interface UserActionsCellProps {
  user: UserListItem;
}

export function UserActionsCell({ user }: UserActionsCellProps) {
  const queryClient = useQueryClient();

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'Actif' | 'Inactif' }) => 
      api.users.updateStatus(id, { status }),
    onSuccess: () => {
      toast.success('Statut mis à jour');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => toast.error("Erreur lors de la mise à jour"),
  });

  const handleToggleStatus = () => {
    const newStatus = user.status === 'Actif' ? 'Inactif' : 'Actif';
    const action = newStatus === 'Actif' ? 'activer' : 'désactiver';
    
    if (confirm(`Voulez-vous vraiment ${action} cet utilisateur ?`)) {
      statusMutation.mutate({ id: user.id, status: newStatus });
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Modifier Button */}
      <Button asChild size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white h-8 px-3">
        <Link href={`/admin/users/${user.id}`}>
          <Pencil className="mr-2 h-3 w-3" /> Modifier
        </Link>
      </Button>
      
      {/* Status Button */}
      {user.status === 'Actif' ? (
        <Button 
            size="sm" 
            className="bg-red-500 hover:bg-red-600 text-white h-8 px-3"
            onClick={handleToggleStatus}
            disabled={statusMutation.isPending}
        >
            {statusMutation.isPending ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Ban className="mr-2 h-3 w-3" />}
            Désactiver
        </Button>
      ) : (
        <Button 
            size="sm" 
            className="bg-green-600 hover:bg-green-700 text-white h-8 px-3"
            onClick={handleToggleStatus}
            disabled={statusMutation.isPending}
        >
            {statusMutation.isPending ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <CheckCircle className="mr-2 h-3 w-3" />}
            Activer
        </Button>
      )}
    </div>
  );
}