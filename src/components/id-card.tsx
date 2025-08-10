
'use client';

import type { TeamMember } from '@/context/app-settings-context';
import { Button } from './ui/button';
import Image from 'next/image';
import { Printer, Trash2, Phone, Mail, MapPin } from 'lucide-react';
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
       <div id={`id-card-print-area-${member.id}`}>
         <div className="w-[320px] h-[512px] bg-white text-gray-800 rounded-2xl shadow-lg flex flex-col font-sans overflow-hidden relative">
            {/* Background city image */}
            <Image
                src="https://placehold.co/400x600.png"
                alt="City background"
                layout="fill"
                objectFit="cover"
                className="opacity-5"
                data-ai-hint="city skyline"
            />
            {/* Red arc shape */}
            <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[400px] h-[250px] bg-red-600 rounded-b-full z-0"></div>

            {/* Red bottom bar */}
            <div className="absolute bottom-0 left-0 w-full h-8 bg-red-600 z-0"></div>

            <main className="flex flex-col items-center flex-1 p-6 z-10">
                {/* Photo */}
                <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-white shadow-lg bg-white mt-8 mb-4">
                    <Image src={member.photo} alt={member.name} width={160} height={160} className="object-cover w-full h-full" />
                </div>
                
                {/* Name & Role */}
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">{member.name}</h2>
                    <p className="text-gray-500">{member.role}</p>
                </div>
                
                {/* Contact Details */}
                <div className="space-y-4 w-full text-left text-sm">
                    {member.phone && (
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-red-600/10 flex items-center justify-center">
                                <Phone className="w-5 h-5 text-red-600" />
                            </div>
                            <span className="text-gray-700">{member.phone}</span>
                        </div>
                    )}
                    {member.email && (
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-full bg-red-600/10 flex items-center justify-center">
                                <Mail className="w-5 h-5 text-red-600" />
                            </div>
                            <span className="text-gray-700">{member.email}</span>
                        </div>
                    )}
                    {member.address && (
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-red-600/10 flex items-center justify-center">
                                <MapPin className="w-5 h-5 text-red-600" />
                            </div>
                            <span className="text-gray-700">{member.address}</span>
                        </div>
                    )}
                </div>

                {/* Barcode */}
                <div className="mt-auto w-full text-center">
                    <BarcodeComponent value={member.id} height={50} displayValue={false} />
                    <p className="text-xs text-gray-500 tracking-widest mt-1">ID {member.id}</p>
                </div>
            </main>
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
