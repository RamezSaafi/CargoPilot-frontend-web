'use client';

import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';

type ContactFormValues = {
  name: string;
  email: string;
  message: string;
};

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>();

  // Use React Query mutation for handling the API call
  const mutation = useMutation({
    mutationFn: (data: ContactFormValues) => api.contact.submit(data),
    onSuccess: () => {
      toast.success("Message envoyé avec succès !", {
        description: "Notre équipe vous recontactera très prochainement.",
      });
      reset(); // Clear the form
    },
    onError: (error: any) => {
      console.error(error);
      toast.error("Échec de l'envoi", {
        description: error.response?.data?.message || "Une erreur est survenue. Veuillez réessayer.",
      });
    },
  });

  const onSubmit = (data: ContactFormValues) => {
    mutation.mutate(data);
  };

  return (
    <form 
      onSubmit={handleSubmit(onSubmit)} 
      className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 relative overflow-hidden"
    >
      {/* Decorative background blob */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-32 h-32 bg-blue-50 rounded-full blur-2xl opacity-50 pointer-events-none"></div>

      <div className="space-y-5 relative z-10">
        
        {/* Name Field */}
        <div className="space-y-2">
          <Label htmlFor="name" className="text-gray-700 font-medium">Nom complet</Label>
          <Input 
            id="name" 
            placeholder="Votre nom"
            className="bg-gray-50 border-gray-200 focus:bg-white transition-all"
            {...register('name', { required: 'Ce champ est requis.' })} 
          />
          {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
        </div>

        {/* Email Field */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-700 font-medium">Email professionnel</Label>
          <Input 
            id="email" 
            type="email"
            placeholder="nom@entreprise.com"
            className="bg-gray-50 border-gray-200 focus:bg-white transition-all"
            {...register('email', { 
              required: 'Ce champ est requis.',
              pattern: {
                value: /^\S+@\S+$/i,
                message: "Veuillez entrer une adresse email valide."
              }
            })} 
          />
          {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
        </div>

        {/* Message Field */}
        <div className="space-y-2">
          <Label htmlFor="message" className="text-gray-700 font-medium">Votre message</Label>
          <Textarea 
            id="message" 
            placeholder="Comment pouvons-nous vous aider ?"
            rows={5} 
            className="bg-gray-50 border-gray-200 focus:bg-white transition-all resize-none"
            {...register('message', { required: 'Ce champ est requis.' })} 
          />
          {errors.message && <p className="text-sm text-red-500">{errors.message.message}</p>}
        </div>

        {/* Submit Button */}
        <Button 
          type="submit" 
          className="w-full bg-blue-600 hover:bg-blue-700 text-lg h-12 font-semibold shadow-md hover:shadow-lg transition-all"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Envoi en cours...
            </>
          ) : (
            <>
              Envoyer le message <Send className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}