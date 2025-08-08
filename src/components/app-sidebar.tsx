
'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { BarChart3, Grid3x3, PanelLeft, Settings, Users, Pill, Truck, Boxes, ClipboardList, Undo2, FileSpreadsheet, CreditCard, Upload, Download } from 'lucide-react';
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
import { ExportDataDialog } from './export-data-dialog';
import { useToast } from '@/hooks/use-toast';


export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const { settings, loadAllSettings } = useAppSettings();
  const [isAccessDialogOpen, setAccessDialogOpen] = useState(false);
  const [isExportDialogOpen, setExportDialogOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();


  const menuItems = [
    { href: '/', label: 'Point of Sale', icon: Grid3x3 },
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/inventory', label: 'Inventory', icon: Boxes },
    { href: '/prescriptions', label: 'Prescriptions', icon: Pill },
    { href: '/sehat-card', label: 'Sehat Card', icon: CreditCard },
    { href: '/invoices', label: 'Billing', icon: ClipboardList },
    { href: '/returns', label: 'Returns', icon: Undo2 },
    { href: '/loadsheet', label: 'Loadsheet', icon: FileSpreadsheet },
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

  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const newSettings = JSON.parse(event.target?.result as string);
                    loadAllSettings(newSettings);
                    toast({
                        title: 'Import Successful',
                        description: 'All application data has been restored from the backup file.',
                    });
                } catch (error) {
                     console.error('Failed to load settings:', error);
                     toast({
                        variant: 'destructive',
                        title: 'Import Failed',
                        description: 'The selected file was not a valid backup file.',
                    });
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
  };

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
                  onClick={handleImportData}
                  tooltip={{ children: 'Import Data' }}
                  className="justify-start"
                >
                    <Upload className="size-5" />
                    <span>Import Data</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setExportDialogOpen(true)}
                  tooltip={{ children: 'Export Data' }}
                  className="justify-start"
                >
                    <Download className="size-5" />
                    <span>Export Data</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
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
      <ExportDataDialog
        isOpen={isExportDialogOpen}
        onOpenChange={setExportDialogOpen}
      />
    </>
  );
}
