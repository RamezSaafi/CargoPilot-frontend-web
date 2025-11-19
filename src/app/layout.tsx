import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import AppProviders from '@/providers/AppProviders'; // <-- 1. Import your new wrapper component

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CargoPilot',
  description: 'Simplifier vos livraisons, optimiser vos trajets.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* 2. Use the AppProviders component to wrap the children */}
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}