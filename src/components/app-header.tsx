
'use client';

import { useState, useEffect } from 'react';
import { useSidebar, SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from './ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { usePathname, useRouter } from 'next/navigation';
import { useAppSettings } from '@/context/app-settings-context';
import Image from 'next/image';
import { Pill } from 'lucide-react';
import Link from 'next/link';
import { AccessKeyDialog } from './access-key-dialog';

export function AppHeader() {
  const { isMobile } = useSidebar();
  const { settings } = useAppSettings();
  const pathname = usePathname();
  const router = useRouter();
  const [showMobileTrigger, setShowMobileTrigger] = useState(false);
  const [isAccessDialogOpen, setAccessDialogOpen] = useState(false);

  useEffect(() => {
    setShowMobileTrigger(isMobile);
  }, [isMobile]);
  
  const handleSettingsClick = () => {
    if (pathname === '/settings') return;
    setAccessDialogOpen(true);
  };
  
  const handleAccessSuccess = () => {
    setAccessDialogOpen(false);
    router.push('/settings');
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex h-auto min-h-14 items-center gap-4 border-b bg-background px-4 py-2 sm:px-6">
          <div className="flex items-center justify-start">
              {showMobileTrigger && (
                  <SidebarTrigger asChild>
                      <Button size="icon" variant="outline" className="sm:hidden">
                          <svg
                          className="h-5 w-5"
                          fill="none"
                          height="24"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          width="24"
                          xmlns="http://www.w3.org/2000/svg"
                          >
                          <line x1="4" x2="20" y1="6" y2="6" />
                          <line x1="4" x2="20" y1="12" y2="12" />
                          <line x1="4" x2="20" y1="18" y2="18" />
                          </svg>
                          <span className="sr-only">Toggle Menu</span>
                      </Button>
                  </SidebarTrigger>
              )}
          </div>
          <div className="flex-1 flex flex-col justify-center items-center gap-0">
              <h1 className="text-2xl font-headline font-semibold">{settings.general.storeName}</h1>
              <p className="text-sm font-body text-muted-foreground">{settings.general.address}</p>
              <p className="text-sm font-body text-muted-foreground">{settings.general.phone}</p>
          </div>
          <div className="flex items-center justify-end">
              <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="overflow-hidden rounded-full">
                      <Avatar>
                          {settings.general.logoUrl ? (
                            <AvatarImage src={settings.general.logoUrl} alt={settings.general.storeName} />
                          ) : (
                            <Pill className="h-5 w-5" />
                          )}
                          <AvatarFallback>{settings.general.storeName.charAt(0)}</AvatarFallback>
                      </Avatar>
                  </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSettingsClick}>Settings</DropdownMenuItem>
                  <DropdownMenuItem>Support</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Logout</DropdownMenuItem>
                  </DropdownMenuContent>
              </DropdownMenu>
          </div>
      </header>
       <AccessKeyDialog 
        isOpen={isAccessDialogOpen}
        onOpenChange={setAccessDialogOpen}
        onSuccess={handleAccessSuccess}
      />
    </>
  );
}
