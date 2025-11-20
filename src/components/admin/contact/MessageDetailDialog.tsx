'use client';

import { ContactMessage } from '@/lib/types/api.types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Trash2, CheckCircle, User, Calendar, MessageSquare } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface MessageDetailDialogProps {
  message: ContactMessage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkAsRead: (id: number) => void;
  onDelete: (id: number) => void;
  isUpdating: boolean;
}

export function MessageDetailDialog({ 
  message, 
  open, 
  onOpenChange,
  onMarkAsRead,
  onDelete,
  isUpdating
}: MessageDetailDialogProps) {
  if (!message) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Mail className="h-5 w-5" />
            Message du contact
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {/* Header Info */}
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 items-center">
              <span className="font-medium text-sm text-gray-500">Nom :</span>
              <span className="col-span-2 font-medium text-gray-900 flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400" /> {message.name}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 items-center">
              <span className="font-medium text-sm text-gray-500">Email :</span>
              <span className="col-span-2 text-blue-600 flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400" /> {message.email}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 items-center">
              <span className="font-medium text-sm text-gray-500">Date d'envoi :</span>
              <span className="col-span-2 text-gray-700 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-400" /> 
                {new Date(message.createdAt).toLocaleDateString('fr-FR', { 
                  year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit' 
                })}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 items-center">
              <span className="font-medium text-sm text-gray-500">Statut :</span>
              <div className="col-span-2">
                <Badge className={message.status === 'Nouveau' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-gray-500 hover:bg-gray-600'}>
                  {message.status}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Message Body */}
          <div className="space-y-2">
             <span className="font-medium text-sm text-gray-500 flex items-center gap-2">
                <MessageSquare className="h-4 w-4" /> Message :
             </span>
             <div className="p-4 bg-gray-50 rounded-md text-gray-700 leading-relaxed border border-gray-100">
                {message.message}
             </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
            {message.status === 'Nouveau' && (
                <Button 
                    className="bg-blue-600 hover:bg-blue-700" 
                    onClick={() => onMarkAsRead(message.id)}
                    disabled={isUpdating}
                >
                    <CheckCircle className="mr-2 h-4 w-4" /> Marquer comme Lu
                </Button>
            )}
            <Button 
                variant="destructive" 
                className="bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                onClick={() => {
                    if(confirm('Supprimer ce message ?')) onDelete(message.id);
                }}
                disabled={isUpdating}
            >
                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}