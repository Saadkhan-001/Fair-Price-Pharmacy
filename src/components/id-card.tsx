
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
      const printWindow = window.open('', '', 'height=800,width=800');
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
        printWindow.document.write(`
          <style>
            @page { size: auto; margin: 0mm; }
            body { margin: 0; }
            .print-card-container { 
              display: flex !important; 
              justify-content: center;
              align-items: center;
              gap: 20px;
              flex-wrap: wrap;
              width: 210mm;
              height: 297mm;
              padding: 10mm;
              box-sizing: border-box;
            }
            .id-card-print-area {
              transform: scale(1.2); 
              transform-origin: top left;
            }
          </style>
        `);
        printWindow.document.write('</head><body><div class="print-card-container">');
        printWindow.document.write(printContent);
        printWindow.document.write('</div></body></html>');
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
      <div className="w-[320px] h-[512px] [perspective:1000px] group">
        <div id={`id-card-print-area-${member.id}`} className="relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] printable-card-wrapper">
          {/* Front of Card */}
          <div className="absolute inset-0 id-card-print-area">
            <div className="w-full h-full bg-card text-card-foreground border rounded-2xl shadow-lg flex flex-col font-sans overflow-hidden">
                <header className="text-center p-4 bg-primary/10 relative h-[150px]">
                  <div className="absolute inset-0 bg-primary opacity-80"></div>
                  <div className="relative z-10 pt-4">
                      {settings.general.logoUrl && (
                          <Image src={settings.general.logoUrl} alt="Logo" width={50} height={50} className="mx-auto mb-1 object-contain rounded-full bg-white p-1" />
                      )}
                      <h3 className="font-bold text-lg text-primary-foreground">{settings.general.storeName}</h3>
                  </div>
                </header>

                <main className="flex flex-col items-center flex-1 pb-4">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white bg-white shadow-lg -mt-16 z-10">
                      <Image src={member.photo} alt={member.name} width={128} height={128} className="object-cover w-full h-full" />
                  </div>
                  <h2 className="text-2xl font-bold mt-4">{member.name}</h2>
                  <p className="text-primary font-semibold">{member.role}</p>

                  <div className="mt-auto w-full text-center px-4">
                    {member.id && <BarcodeComponent value={member.id} height={40} displayValue={false} />}
                  </div>
                </main>
                
                <footer className="w-full text-center py-2 bg-primary/10 text-xs">
                  {settings.general.address}
                </footer>
            </div>
          </div>
          
          {/* Back of Card */}
          <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden] id-card-print-area">
            <div className="w-full h-full bg-card text-card-foreground border rounded-2xl shadow-lg flex flex-col font-sans overflow-hidden">
                <header className="h-[50px] bg-primary"></header>
                <main className="flex-1 px-6 py-4 space-y-3 text-sm">
                    <div className="flex items-center gap-3 border-b pb-2">
                        <User className="w-5 h-5 text-muted-foreground" />
                        <div>
                            <span className="text-xs text-muted-foreground">Name</span>
                            <p className="font-medium leading-tight">{member.name}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 border-b pb-2">
                        <Fingerprint className="w-5 h-5 text-muted-foreground" />
                        <div>
                            <span className="text-xs text-muted-foreground">CNIC</span>
                            <p className="font-medium font-mono leading-tight">{member.cnic}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 border-b pb-2">
                        <Phone className="w-5 h-5 text-muted-foreground" />
                        <div>
                            <span className="text-xs text-muted-foreground">Phone</span>
                            <p className="font-medium leading-tight">{member.phone}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 border-b pb-2">
                        <Home className="w-5 h-5 text-muted-foreground" />
                        <div>
                            <span className="text-xs text-muted-foreground">Address</span>
                            <p className="font-medium leading-tight">{member.address}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Droplet className="w-5 h-5 text-muted-foreground" />
                        <div>
                            <span className="text-xs text-muted-foreground">Blood Group</span>
                            <p className="font-bold">{member.bloodGroup}</p>
                        </div>
                    </div>
                </main>
                <footer className="w-full text-center p-3 mt-auto bg-slate-800 text-white text-xs">
                    <p>If found, please return to {settings.general.address}.</p>
                    <p>Contact: {settings.general.phone}</p>
                </footer>
            </div>
          </div>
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
