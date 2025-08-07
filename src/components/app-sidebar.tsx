'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { BarChart3, Grid3x3, PanelLeft, Settings, ShoppingBag, FileText, Users } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();

  const menuItems = [
    { href: '/', label: 'POS', icon: Grid3x3 },
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/invoices', label: 'Invoices', icon: FileText },
    { href: '/customers', label: 'Customers', icon: Users },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="h-14 flex items-center justify-between p-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ShoppingBag />
            </Link>
          </Button>
          <span className="font-bold text-lg group-data-[collapsible=icon]:hidden">
            Aura POS
          </span>
        </div>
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
              <Link href={item.href} legacyBehavior passHref>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label }}
                  className="justify-start"
                >
                  <a>
                    <item.icon className="size-5" />
                    <span>{item.label}</span>
                  </a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
