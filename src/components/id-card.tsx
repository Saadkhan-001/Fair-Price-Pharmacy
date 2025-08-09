
'use client';

import type { TeamMember } from '@/context/app-settings-context';
import { useAppSettings } from '@/context/app-settings-context';
import { Button } from './ui/button';
import Image from 'next/image';
import { Printer, Trash2 } from 'lucide-react';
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
    const printContent = document.querySelector(`#id-card-${member.id}`)?.innerHTML;
    if (printContent) {
      const printWindow = window.open('', '', 'height=500,width=400');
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
        printWindow.document.write('<style>body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 0; background: white; } .id-card-print { transform: scale(1.2); transform-origin: top left; } .grayscale-img { filter: grayscale(100%); } </style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(`<div class="id-card-print">${printContent}</div>`);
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
      <div id={`id-card-${member.id}`} className="w-[300px] h-[475px] bg-card text-card-foreground border rounded-xl shadow-md flex flex-col relative font-sans break-inside-avoid overflow-hidden">
        <header className="text-center w-full bg-primary/10 py-6">
            {settings.general.logoUrl && (
                 <Image src={settings.general.logoUrl} alt="Logo" width={60} height={60} className="mx-auto mb-2 object-contain" />
            )}
            <h3 className="font-bold text-lg text-primary">{settings.general.storeName}</h3>
        </header>

        <main className="flex flex-col items-center py-4 flex-1 -mt-10">
            <div className="w-[120px] h-[120px] rounded-full overflow-hidden border-4 border-primary bg-white shadow-lg mb-4">
                <Image src={member.photo} alt={member.name} width={120} height={120} className="object-cover w-full h-full grayscale-img" />
            </div>
            <h2 className="text-2xl font-bold">{member.name}</h2>
            <p className="text-primary font-semibold">{member.role}</p>

            <div className="w-full text-xs text-left space-y-3 pt-6 px-4">
                <div className="flex justify-between border-b pb-1">
                    <span className="font-semibold text-muted-foreground">CNIC:</span>
                    <span className="font-mono">{member.cnic}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                    <span className="font-semibold text-muted-foreground">Blood Group:</span>
                    <span className="font-bold">{member.bloodGroup}</span>
                </div>
            </div>
        </main>
        
        <footer className="w-full text-center p-2 mt-auto">
           {member.id && <BarcodeComponent value={member.id} height={40} displayValue={false} />}
        </footer>
      </div>
       <div className="flex justify-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" /> Print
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
