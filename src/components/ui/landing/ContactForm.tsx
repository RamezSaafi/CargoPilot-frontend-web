'use client';

import { useForm, SubmitHandler } from 'react-hook-form';
import { toast } from 'sonner';
import apiClient from '@/lib/apiClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

// Define a TypeScript type for our form data for type safety
type FormValues = {
  name: string;
  email: string;
  message: string;
};

export default function ContactForm() {
  // Initialize react-hook-form. It handles state, validation, and submission.
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }, // We get useful state like errors and submission status
  } = useForm<FormValues>();

  // This is the function that will be called when the form is submitted successfully
  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      // Use our pre-configured apiClient to send the form data to the backend.
      // The endpoint '/contact' matches the public controller we created in NestJS.
      await apiClient.post('/contact', data);
      
      // If the API call is successful, show a success toast.
      toast.success("Message Sent!", {
        description: "Thank you for contacting us. We will get back to you shortly.",
      });

      // Clear the form fields after a successful submission.
      reset();

    } catch (error: any) {
      // If the API call fails, show an error toast.
      const errorMessage = error.response?.data?.message || 'An unexpected error occurred. Please try again.';
      toast.error("Submission Failed", {
        description: errorMessage,
      });
    }
  };

  return (
    // The `handleSubmit` function from the library wraps our `onSubmit` function.
    // It prevents the default browser form submission and handles validation first.
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid w-full items-center gap-1.5">
        <Label htmlFor="name">Nom</Label>
        {/* The `register` function links this input to the form state and validation rules */}
        <Input 
          id="name" 
          placeholder="Votre nom complet"
          {...register('name', { required: 'Your name is required.' })} 
        />
        {/* Display an error message if the 'name' field fails validation */}
        {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
      </div>

      <div className="grid w-full items-center gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input 
          id="email" 
          type="email"
          placeholder="your.email@example.com"
          {...register('email', { 
            required: 'Your email is required.',
            pattern: {
              value: /^\S+@\S+$/i,
              message: "Please enter a valid email address."
            }
          })} 
        />
        {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
      </div>

      <div className="grid w-full items-center gap-1.5">
        <Label htmlFor="message">Message</Label>
        <Textarea 
          id="message" 
          placeholder="How can we help you?"
          rows={5} 
          {...register('message', { required: 'A message is required.' })} 
        />
        {errors.message && <p className="text-sm text-red-600">{errors.message.message}</p>}
      </div>

      {/* The button is automatically disabled while the form is submitting */}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Sending...' : 'Submit'}
      </Button>
    </form>
  );
}