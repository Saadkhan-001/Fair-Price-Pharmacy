
'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { BarChart3, Grid3x3, PanelLeft, Settings, Users, Pill, Truck, Boxes, ClipboardList, Undo2, FileSpreadsheet, CreditCard } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useAppSettings } from '@/context/app-settings-context';
import { Separator } from './ui/separator';
import { AccessKeyDialog } from './access-key-dialog';

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const { settings } = useAppSettings();
  const [isAccessDialogOpen, setAccessDialogOpen] = useState(false);
  const router = useRouter();


  const menuItems = [
    { href: '/', label: 'Point of Sale', icon: Grid3x3 },
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/inventory', label: 'Inventory', icon: Boxes },
    { href: '/prescriptions', label: 'Prescriptions', icon: Pill },
    { href: '/sehat-card', label: 'Sehat Card', icon: CreditCard },
    { href: '/invoices', label: 'Billing', icon: ClipboardList },
    { href: '/returns', label: 'Returns', icon: Undo2 },
    { href: '/loadsheet', label: 'Loadsheet', icon: FileSpreadsheet },
    { href: '/customers', label: 'Customers', icon: Users },
    { href: '/distributors', label: 'Distributors', icon: Truck },
  ];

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
      <Sidebar collapsible="icon" className="border-r">
        <SidebarHeader className="h-14 flex items-center justify-end p-2">
          {isMobile && <SidebarTrigger asChild>
            <Button variant="ghost" size="icon">
              <PanelLeft />
            </Button>
          </SidebarTrigger>}
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  as={Link}
                  href={item.href}
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label }}
                  className="justify-start"
                >
                  <item.icon className="size-5" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <Separator className="my-1" />
          <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={handleSettingsClick}
                  isActive={pathname.startsWith('/settings')}
                  tooltip={{ children: 'Settings' }}
                  className="justify-start"
                >
                    <Settings className="size-5" />
                    <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <AccessKeyDialog 
        isOpen={isAccessDialogOpen}
        onOpenChange={setAccessDialogOpen}
        onSuccess={handleAccessSuccess}
      />
    </>
  );
}
