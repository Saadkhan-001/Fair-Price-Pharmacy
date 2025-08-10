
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
import { QRCodeComponent } from './qr-code-component';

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
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 0; }
            .print-card-container { 
              display: flex;
              justify-content: center;
              align-items: center;
              width: 100vw;
              height: 100vh;
            }
             .id-card-print-wrapper, .id-card-print-wrapper > div, .id-card-print-wrapper > div > div {
                transform: none !important;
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

  const qrCodeData = `ID: ${member.id}\nName: ${member.name}\nRole: ${member.role}`;

  return (
    <div className="space-y-2">
      <div id={`id-card-print-area-${member.id}`} className="id-card-print-wrapper">
        <div className="w-[320px] h-[512px] [perspective:1000px] group">
          <div className="relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
            {/* Front of Card */}
            <div className="absolute inset-0">
              <div className="w-full h-full bg-white text-gray-800 border rounded-2xl shadow-lg flex flex-col font-sans overflow-hidden">
                <header className="p-4 bg-blue-600 text-white text-center">
                  {settings.general.logoUrl && (
                    <Image src={settings.general.logoUrl} alt="Logo" width={180} height={40} className="mx-auto object-contain" />
                  )}
                  <h3 className="font-bold text-lg mt-2">{settings.general.storeName}</h3>
                </header>

                <main className="flex flex-col items-center flex-1 pb-4 pt-8 bg-gray-50 relative">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg -mt-20 z-10 bg-white">
                      <Image src={member.photo} alt={member.name} width={128} height={128} className="object-cover w-full h-full grayscale" />
                  </div>
                  <div className="text-center mt-4">
                      <h2 className="text-2xl font-bold text-gray-900">{member.name}</h2>
                      <p className="text-blue-600 font-semibold">{member.role}</p>
                  </div>
                  <div className="mt-auto w-full text-center px-4">
                      <p className="text-xs text-gray-500">Employee ID</p>
                      <p className="font-mono text-lg font-semibold text-gray-700 tracking-wider">{member.id}</p>
                  </div>
                </main>
                <div className="w-full h-4 bg-yellow-400"></div>
              </div>
            </div>
            
            {/* Back of Card */}
            <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
              <div className="w-full h-full bg-white text-gray-800 border rounded-2xl shadow-lg flex flex-col font-sans overflow-hidden">
                <header className="h-[50px] bg-blue-600"></header>
                <main className="flex-1 px-6 py-4 space-y-3 text-sm flex flex-col items-center justify-center">
                    <div className="w-full">
                        <div className="flex items-center gap-3 border-b pb-2">
                            <Fingerprint className="w-5 h-5 text-gray-500" />
                            <div>
                                <span className="text-xs text-gray-500">CNIC</span>
                                <p className="font-medium leading-tight">{member.cnic}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 border-b py-2">
                            <Phone className="w-5 h-5 text-gray-500" />
                            <div>
                                <span className="text-xs text-gray-500">Phone</span>
                                <p className="font-medium leading-tight">{member.phone || 'N/A'}</p>
                            </div>
                        </div>
                         <div className="flex items-center gap-3 border-b py-2">
                            <Home className="w-5 h-5 text-gray-500" />
                            <div>
                                <span className="text-xs text-gray-500">Address</span>
                                <p className="font-medium leading-tight">{member.address || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 py-2">
                            <Droplet className="w-5 h-5 text-gray-500" />
                            <div>
                                <span className="text-xs text-gray-500">Blood Group</span>
                                <p className="font-bold">{member.bloodGroup}</p>
                            </div>
                        </div>
                    </div>
                    <div className="w-32 h-32 mt-4">
                       <QRCodeComponent data={qrCodeData} />
                    </div>
                </main>
                <footer className="w-full text-center p-3 mt-auto bg-gray-800 text-white text-xs">
                    <p>If found, please contact the number above.</p>
                </footer>
              </div>
            </div>
          </div>
        </div>
      </div>
       <div className="flex justify-center gap-2 mt-2">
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
