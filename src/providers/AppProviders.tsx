'use client';

import { Toaster } from "@/components/ui/sonner"; // <-- Import Toaster here
import QueryProvider from './QueryProvider';

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      {children}
      <Toaster richColors position="top-right" /> {/* <-- Move Toaster here */}
    </QueryProvider>
  );
}