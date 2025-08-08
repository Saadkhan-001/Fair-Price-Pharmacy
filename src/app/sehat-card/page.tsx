
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Printer, Search, Trash2, Eye, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import type { SehatCardRecord, MedicineItem } from '@/context/app-settings-context';
import { SehatCardBill } from '@/components/sehat-card-bill';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const medicineSchema = z.object({
    name: z.string().min(1, 'Medicine name is required'),
    price: z.coerce.number().min(0, 'Price must be a positive number'),
});

const sehatCardSchema = z.object({
  name: z.string().min(3, 'Name is required'),
  phoneNumber: z.string().min(11, 'A valid phone number is required'),
  cnicNumber: z.string().min(13, 'A valid CNIC number is required'),
  block: z.string().min(1, 'Block is required'),
  sehatCardNumber: z.string().min(5, 'Sehat Card number is required'),
  billNumber: z.string().min(1, 'Bill number is required'),
  billDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "A valid bill date is required",
  }),
  medicines: z.array(medicineSchema).min(1, 'At least one medicine is required'),
});


interface GroupedRecord {
  patientInfo: Omit<SehatCardRecord, 'billNumber' | 'billAmount' | 'billDate' | 'medicines'>;
  bills: {
    billNumber: string;
    billAmount: number;
    billDate: string;
    medicines: MedicineItem[];
  }[];
  totalBilled: number;
}

export default function SehatCardPage() {
  const { settings, setSettings } = useAppSettings();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [recordToPrint, setRecordToPrint] = useState<SehatCardRecord | null>(null);
  const [recordToView, setRecordToView] = useState<SehatCardRecord | null>(null);

  const filteredRecords = useMemo(() => {
    let records = settings.sehatCardRecords;

    if (searchTerm) {
        records = records.filter(record =>
            record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            record.cnicNumber.includes(searchTerm) ||
            record.billNumber.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    return records.sort((a,b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime());

  }, [settings.sehatCardRecords, searchTerm]);

  const handleDeleteRecord = (billNumber: string) => {
    const newRecords = settings.sehatCardRecords.filter(r => r.billNumber !== billNumber);
    setSettings({ sehatCardRecords: newRecords });
    toast({
      title: "Record Deleted",
      description: `Sehat Card record ${billNumber} has been successfully deleted.`,
    });
  }
  
  const findRecordByBillNumber = (billNumber: string) => {
    return settings.sehatCardRecords.find(r => r.billNumber === billNumber);
  }

  const handlePrint = (billNumber: string) => {
    const record = findRecordByBillNumber(billNumber);
    if(record) {
        setRecordToPrint(record);
        setTimeout(() => {
            window.print();
            setRecordToPrint(null);
        }, 100);
    }
  };
  
  const handleView = (billNumber: string) => {
    const record = findRecordByBillNumber(billNumber);
    if(record) {
        setRecordToView(record);
    }
  }
  
  return (
    <>
       <style>{`
        @media print {
            body > div:not(.printable-bill-container) {
                display: none;
            }
            .printable-bill-container {
                display: block;
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                padding: 1rem;
                background-color: white;
            }
            .no-print {
                display: none !important;
            }
        }
      `}</style>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 no-print">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Sehat Card Records</h2>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Patient Bills</CardTitle>
            <CardDescription>A complete log of all bills processed under the Sehat Card program.</CardDescription>
             <div className="relative w-full max-w-sm mt-4">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search by name, CNIC, or bill number..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
          </CardHeader>
          <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Patient Name</TableHead>
                        <TableHead>CNIC</TableHead>
                        <TableHead>Bill #</TableHead>
                        <TableHead>Bill Amount</TableHead>
                        <TableHead>Bill Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredRecords.map(record => (
                        <TableRow key={record.billNumber}>
                            <TableCell className="font-medium">{record.name}</TableCell>
                            <TableCell>{record.cnicNumber}</TableCell>
                            <TableCell><Badge variant="secondary">{record.billNumber}</Badge></TableCell>
                            <TableCell>PKR {record.billAmount.toFixed(2)}</TableCell>
                            <TableCell>{new Date(record.billDate).toLocaleDateString()}</TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <span className="sr-only">Open menu</span>
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleView(record.billNumber)}>
                                        <Eye className="mr-2 h-4 w-4" /> View
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handlePrint(record.billNumber)}>
                                        <Printer className="mr-2 h-4 w-4" /> Print
                                    </DropdownMenuItem>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </DropdownMenuItem>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>This will permanently delete the bill {record.billNumber}.</AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDeleteRecord(record.billNumber)}>Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
             {filteredRecords.length === 0 && (
                <div className="text-center p-8 text-muted-foreground">
                    No records found for the current search term.
                </div>
             )}
          </CardContent>
        </Card>
      </div>
      
      {/* View Dialog */}
      <Dialog open={!!recordToView} onOpenChange={(open) => !open && setRecordToView(null)}>
        <DialogContent className="max-w-3xl">
            <DialogHeader>
                <DialogTitle>Bill Preview</DialogTitle>
            </DialogHeader>
            <div className="max-h-[70vh] overflow-y-auto p-1">
                 {recordToView && <SehatCardBill record={recordToView} />}
            </div>
        </DialogContent>
      </Dialog>
      
      {/* Print container */}
      {recordToPrint && (
        <div className="printable-bill-container hidden">
            <SehatCardBill record={recordToPrint} />
        </div>
      )}
    </>
  );
}
