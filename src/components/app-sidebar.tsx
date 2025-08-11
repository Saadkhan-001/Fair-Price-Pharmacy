
'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { BarChart3, Grid3x3, PanelLeft, Settings, Users, Pill, Truck, Boxes, ClipboardList, Undo2, FileSpreadsheet, CreditCard, Upload, Download, Scissors, Trash2 } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useAppSettings } from '@/context/app-settings-context';
import { AccessKeyDialog } from './access-key-dialog';
import { ExportDataDialog } from './export-data-dialog';
import { useToast } from '@/hooks/use-toast';
import { ClearDataDialog } from './clear-data-dialog';


export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const { settings, loadAllSettings } = useAppSettings();
  const [isAccessDialogOpen, setAccessDialogOpen] = useState(false);
  const [isExportDialogOpen, setExportDialogOpen] = useState(false);
  const [isClearDataOpen, setClearDataOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();


  const menuItems = [
    { href: '/', label: 'Point of Sale', icon: Grid3x3 },
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/inventory', label: 'Inventory', icon: Boxes },
    { href: '/prescriptions', label: 'Surgical Sets', icon: Scissors },
    { href: '/sehat-card', label: 'Sehat Card', icon: CreditCard },
    { href: '/invoices', label: 'Sales', icon: ClipboardList },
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
           <SidebarMenu>
               <SidebarMenuItem className="p-0">
                  <div className="flex items-center justify-center gap-2 w-full p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:flex-col">
                      <SidebarMenuButton
                        onClick={handleImportData}
                        tooltip={{ children: 'Import Data' }}
                        className="flex-1 justify-center !p-2"
                        size="sm"
                      >
                          <Upload className="size-4" />
                          <span className="group-data-[collapsible=icon]:hidden">Import</span>
                      </SidebarMenuButton>
                      <SidebarMenuButton
                        onClick={() => setExportDialogOpen(true)}
                        tooltip={{ children: 'Export Data' }}
                        className="flex-1 justify-center !p-2"
                        size="sm"
                      >
                          <Download className="size-4" />
                          <span className="group-data-[collapsible=icon]:hidden">Export</span>
                      </SidebarMenuButton>
                       <SidebarMenuButton
                        onClick={() => setClearDataOpen(true)}
                        tooltip={{ children: 'Clear Old Data' }}
                        className="flex-1 justify-center !p-2"
                        variant="destructive"
                        size="sm"
                      >
                          <Trash2 className="size-4" />
                          <span className="group-data-[collapsible=icon]:hidden">Clear</span>
                      </SidebarMenuButton>
                  </div>
              </SidebarMenuItem>
              <SidebarSeparator className="my-2" />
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
       <ClearDataDialog
        isOpen={isClearDataOpen}
        onOpenChange={setClearDataOpen}
      />
    </>
  );
}
