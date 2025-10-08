import type { Metadata } from 'next';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { Toaster } from '@/components/ui/toaster';
import { Inter, Permanent_Marker } from 'next/font/google';
import { cn } from '@/lib/utils';
import { UserProvider } from '@/context/user-context';

export const metadata: Metadata = {
  title: '7chan',
  description: 'Uma cópia barata do 4chan',
};

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const permanentMarker = Permanent_Marker({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-permanent-marker',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={cn(
          'font-body antialiased',
          inter.variable,
          permanentMarker.variable
        )}
      >
        <FirebaseClientProvider>
          <UserProvider>
            {children}
            <Toaster />
          </UserProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
