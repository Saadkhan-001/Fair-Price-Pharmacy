
import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Toaster } from '@/components/ui/toaster';
import { AppSettingsProvider } from '@/context/app-settings-context';
import { AppHeader } from '@/components/app-header';
import { AuthProvider, AuthGuard } from '@/context/auth-context';

export const metadata: Metadata = {
  title: 'Aura POS',
  description: 'A modern and intuitive POS for pharmacies.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Varela+Round&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <AppSettingsProvider>
            <AuthGuard>
              <SidebarProvider>
                <div className="flex min-h-screen">
                  <AppSidebar />
                  <SidebarInset className="flex-1 flex flex-col">
                    <AppHeader />
                    {children}
                  </SidebarInset>
                </div>
              </SidebarProvider>
            </AuthGuard>
          </AppSettingsProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
