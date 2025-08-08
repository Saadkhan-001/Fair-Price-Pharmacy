
'use client';

import { useSidebar, SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from './ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { usePathname } from 'next/navigation';
import { useAppSettings } from '@/context/app-settings-context';
import Image from 'next/image';
import { Pill } from 'lucide-react';
import Link from 'next/link';

function getPageTitle(path: string): string {
    if (path === '/') return 'Point of Sale';
    const name = path.split('/').pop() || 'pos';
    return name.charAt(0).toUpperCase() + name.slice(1);
}


export function AppHeader() {
  const { isMobile } = useSidebar();
  const { settings } = useAppSettings();
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
        {isMobile && (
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
        <div className="flex-1 flex justify-center items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
                {settings.general.logoUrl ? (
                  <Image src={settings.general.logoUrl} alt="Logo" width={24} height={24} className="rounded-sm dark:invert" />
                ) : (
                  <Pill />
                )}
              </Link>
            <h1 className="text-2xl font-semibold">{settings.general.storeName}</h1>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="overflow-hidden rounded-full">
                <Avatar>
                    <AvatarImage src="https://placehold.co/32x32.png" alt="@shadcn" />
                    <AvatarFallback>CN</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-background">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
    </header>
  );
}
