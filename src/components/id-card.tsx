
'use client';

import type { TeamMember } from '@/context/app-settings-context';
import { useAppSettings } from '@/context/app-settings-context';
import { Button } from './ui/button';
import Image from 'next/image';
import { Printer, Trash2, Fingerprint, Droplet, Phone, Home, User } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { BarcodeComponent } from './barcode-component';

interface IdCardProps {
    member: TeamMember;
    onDelete: (id: string) => void;
}

export function IdCard({ member, onDelete }: IdCardProps) {
  const { settings } = useAppSettings();

  const handlePrint = () => {
    const printContent = document.querySelector(`#id-card-print-area-${member.id}`)?.innerHTML;
    if (printContent) {
      const printWindow = window.open('', '', 'height=600,width=400');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Print ID Card</title>');
        Array.from(document.styleSheets).forEach(styleSheet => {
          if (styleSheet.href) {
            const link = printWindow.document.createElement('link');
            link.rel = 'stylesheet';
            link.href = styleSheet.href;
            printWindow.document.head.appendChild(link);
          } else if (styleSheet.cssRules) {
            const style = printWindow.document.createElement('style');
            style.textContent = Array.from(styleSheet.cssRules).map(rule => rule.cssText).join('');
            printWindow.document.head.appendChild(style);
          }
        });
        printWindow.document.write('<style>body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 0; background: white; } .id-card-print-area { transform: scale(1.1); transform-origin: top left; } .grayscale-img { filter: grayscale(100%); }</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(printContent);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        
        setTimeout(() => {
            if (!printWindow.closed) {
                 printWindow.focus();
                 printWindow.print();
                 printWindow.close();
            }
        }, 500);
      }
    }
  };

  return (
    <div className="space-y-2">
      <div id={`id-card-print-area-${member.id}`} className="printable-card-wrapper">
         <div className="w-[320px] h-[512px] bg-card text-card-foreground border rounded-2xl shadow-lg flex flex-col font-sans overflow-hidden">
            {/* Header */}
            <header className="text-center p-4 bg-primary/10">
                {settings.general.logoUrl && (
                    <Image src={settings.general.logoUrl} alt="Logo" width={50} height={50} className="mx-auto mb-2 object-contain" />
                )}
                <h3 className="font-bold text-lg text-primary">{settings.general.storeName}</h3>
                <p className="text-xs text-primary/80">{settings.general.address}</p>
            </header>

            {/* Photo & Name */}
            <div className="flex flex-col items-center py-4 flex-shrink-0 -mt-8">
                <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-primary bg-white shadow-lg mb-2">
                    <Image src={member.photo} alt={member.name} width={112} height={112} className="object-cover w-full h-full" />
                </div>
                <h2 className="text-2xl font-bold">{member.name}</h2>
                <p className="text-primary font-semibold">{member.role}</p>
            </div>

            {/* Details */}
            <main className="flex-1 px-6 py-2 space-y-3 text-sm">
                <div className="flex items-center gap-3 border-t pt-3">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Address</span>
                        <span className="font-medium leading-tight">{member.address}</span>
                    </div>
                </div>
                <div className="flex items-center gap-3 border-t pt-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Phone</span>
                        <span className="font-medium">{member.phone}</span>
                    </div>
                </div>
                 <div className="flex items-center gap-3 border-t pt-3">
                    <Fingerprint className="w-4 h-4 text-muted-foreground" />
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">CNIC</span>
                        <span className="font-medium font-mono">{member.cnic}</span>
                    </div>
                </div>
                <div className="flex items-center gap-3 border-t pt-3">
                    <Droplet className="w-4 h-4 text-muted-foreground" />
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Blood Group</span>
                        <span className="font-bold">{member.bloodGroup}</span>
                    </div>
                </div>
            </main>
            
            {/* Footer / Barcode */}
            <footer className="w-full text-center p-3 mt-auto bg-primary/10">
               {member.id && <BarcodeComponent value={member.id} height={30} displayValue={false} />}
            </footer>
        </div>
      </div>
       <div className="flex justify-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" /> Print Card
            </Button>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the ID card for {member.name}.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(member.id)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    </div>
  );
}
