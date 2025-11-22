'use client';

import { Toaster } from "@/components/ui/sonner";
import QueryProvider from './QueryProvider';
import { ThemeProvider } from "next-themes";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      {/* ForcedTheme="light" ensures it stays light even if user OS is dark */}
      <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" disableTransitionOnChange>
        {children}
        <Toaster richColors position="top-right" />
      </ThemeProvider>
    </QueryProvider>
  );
}