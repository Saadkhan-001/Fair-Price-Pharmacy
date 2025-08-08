
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Printer, Search, Trash2, Eye } from 'lucide-react';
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

  const form = useForm<z.infer<typeof sehatCardSchema>>({
    resolver: zodResolver(sehatCardSchema),
    defaultValues: {
      billDate: new Date().toISOString().split('T')[0],
      billNumber: `${settings.orderNumberPrefix}-${settings.nextOrderNumber}`,
      medicines: [{ name: '', price: 0 }],
      name: '',
      phoneNumber: '',
      cnicNumber: '',
      block: '',
      sehatCardNumber: '',
    },
  });
  
  const cnicValue = form.watch('cnicNumber');

  useEffect(() => {
      if (cnicValue && cnicValue.length >= 13) {
          const existingRecord = settings.sehatCardRecords.find(r => r.cnicNumber === cnicValue);
          if (existingRecord) {
              form.setValue('name', existingRecord.name);
              form.setValue('phoneNumber', existingRecord.phoneNumber);
              form.setValue('block', existingRecord.block);
              form.setValue('sehatCardNumber', existingRecord.sehatCardNumber);
          }
      }
  }, [cnicValue, settings.sehatCardRecords, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "medicines"
  });

  const watchMedicines = form.watch('medicines');
  const totalBillAmount = watchMedicines.reduce((sum, med) => sum + (med.price || 0), 0);
  
  const groupedAndFilteredRecords = useMemo(() => {
    const grouped = settings.sehatCardRecords.reduce((acc, record) => {
      const { billNumber, billAmount, billDate, medicines, ...patientInfo } = record;
      
      if (!acc[patientInfo.cnicNumber]) {
        acc[patientInfo.cnicNumber] = {
          patientInfo,
          bills: [],
          totalBilled: 0
        };
      }
      
      acc[patientInfo.cnicNumber].bills.push({ billNumber, billAmount, billDate, medicines });
      acc[patientInfo.cnicNumber].totalBilled += billAmount;
      
      return acc;
    }, {} as Record<string, GroupedRecord>);

    let recordsArray = Object.values(grouped);

    if (searchTerm) {
        recordsArray = recordsArray.filter(group =>
            group.patientInfo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            group.patientInfo.cnicNumber.includes(searchTerm) ||
            group.bills.some(bill => bill.billNumber.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }
    
    return recordsArray.sort((a,b) => new Date(b.bills[b.bills.length - 1].billDate).getTime() - new Date(a.bills[a.bills.length - 1].billDate).getTime());

  }, [settings.sehatCardRecords, searchTerm]);

  const onSubmit = (values: z.infer<typeof sehatCardSchema>) => {
    const billAmount = values.medicines.reduce((sum, med) => sum + med.price, 0);
    const newRecord: SehatCardRecord = { ...values, billAmount };

    const newRecords = [...settings.sehatCardRecords, newRecord];
    setSettings({ 
      sehatCardRecords: newRecords,
      nextOrderNumber: settings.nextOrderNumber + 1
    });
    toast({
      title: 'Record Added',
      description: `Sehat Card record for ${values.name} has been successfully added.`,
    });
    form.reset({
      billDate: new Date().toISOString().split('T')[0],
      billNumber: `${settings.orderNumberPrefix}-${settings.nextOrderNumber + 1}`,
      medicines: [{ name: '', price: 0 }],
      name: '',
      phoneNumber: '',
      cnicNumber: '',
      block: '',
      sehatCardNumber: '',
    });
  };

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
          <h2 className="text-3xl font-bold tracking-tight">Sehat Card Management</h2>
        </div>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>Create New Sehat Card Bill</CardTitle>
                <CardDescription>
                  Enter patient's CNIC. If they are a returning patient, their details will be filled automatically.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 rounded-lg border p-4">
                  <h3 className="font-semibold">Patient Information</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <FormField control={form.control} name="cnicNumber" render={({ field }) => (<FormItem><FormLabel>CNIC Number</FormLabel><FormControl><Input placeholder="17301-xxxxxxx-x" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Patient Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="phoneNumber" render={({ field }) => (<FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="03001234567" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="block" render={({ field }) => (<FormItem><FormLabel>Block</FormLabel><FormControl><Input placeholder="A" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="sehatCardNumber" render={({ field }) => (<FormItem><FormLabel>Sehat Card #</FormLabel><FormControl><Input placeholder="SC-12345" {...field} /></FormControl><FormMessage /></FormItem>)} />
                   </div>
                </div>

                <div className="space-y-4 rounded-lg border p-4">
                  <h3 className="font-semibold">Bill Details</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                     <FormField control={form.control} name="billNumber" render={({ field }) => (<FormItem><FormLabel>Bill Number</FormLabel><FormControl><Input {...field} readOnly /></FormControl><FormMessage /></FormItem>)} />
                     <FormField control={form.control} name="billDate" render={({ field }) => (<FormItem><FormLabel>Open Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>)} />
                   </div>
                </div>

                 <div className="space-y-4 rounded-lg border p-4">
                    <div className="flex justify-between items-center">
                        <h3 className="font-semibold">Medicines</h3>
                        <Button type="button" size="sm" variant="outline" onClick={() => append({ name: '', price: 0 })}>
                            <PlusCircle className="mr-2 h-4 w-4"/> Add Medicine
                        </Button>
                    </div>
                    {fields.map((field, index) => (
                        <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                            <FormField
                                control={form.control}
                                name={`medicines.${index}.name`}
                                render={({ field }) => (
                                    <FormItem className="md:col-span-2"><FormLabel className="sr-only">Medicine</FormLabel><FormControl><Input {...field} placeholder="Medicine Name" /></FormControl><FormMessage/></FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`medicines.${index}.price`}
                                render={({ field }) => (
                                    <FormItem><FormLabel className="sr-only">Price</FormLabel><FormControl>
                                       <div className="flex items-center gap-2">
                                         <Input {...field} type="number" placeholder="Price"/>
                                         <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                       </div>
                                    </FormControl><FormMessage/></FormItem>
                                )}
                            />
                        </div>
                    ))}
                    <div className="text-right font-bold text-lg">Total: PKR {totalBillAmount.toFixed(2)}</div>
                 </div>
              </CardContent>
              <CardFooter>
                <Button type="submit">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Record
                </Button>
              </CardFooter>
            </Card>
          </form>
        </FormProvider>

        <Card>
          <CardHeader>
            <CardTitle>Patient Records</CardTitle>
             <div className="relative w-full max-w-sm mt-2">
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
             <Accordion type="multiple" className="w-full">
                {groupedAndFilteredRecords.map((group) => (
                    <AccordionItem value={group.patientInfo.cnicNumber} key={group.patientInfo.cnicNumber}>
                        <AccordionTrigger className="hover:bg-muted/50 px-4 rounded-md">
                           <div className="flex justify-between items-center w-full">
                                <div className="text-left">
                                    <p className="font-semibold">{group.patientInfo.name}</p>
                                    <p className="text-sm text-muted-foreground">{group.patientInfo.cnicNumber}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-muted-foreground">Total Billed</p>
                                    <p className="font-semibold">PKR {group.totalBilled.toFixed(2)}</p>
                                </div>
                           </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-2">
                           <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Bill #</TableHead>
                                    <TableHead>Bill Amount</TableHead>
                                    <TableHead>Bill Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {group.bills.map(bill => (
                                        <TableRow key={bill.billNumber}>
                                            <TableCell><Badge variant="secondary">{bill.billNumber}</Badge></TableCell>
                                            <TableCell>PKR {bill.billAmount.toFixed(2)}</TableCell>
                                            <TableCell>{new Date(bill.billDate).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right space-x-2">
                                                 <Button variant="ghost" size="sm" onClick={() => handleView(bill.billNumber)}>
                                                    <Eye className="mr-2 h-4 w-4" /> View
                                                 </Button>
                                                 <Button variant="outline" size="sm" onClick={() => handlePrint(bill.billNumber)}>
                                                    <Printer className="mr-2 h-4 w-4" /> Print
                                                 </Button>
                                                 <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive" size="sm"><Trash2 className="mr-2 h-4 w-4"/>Delete</Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>This will permanently delete the bill {bill.billNumber}.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDeleteRecord(bill.billNumber)}>Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </AccordionContent>
                    </AccordionItem>
                ))}
             </Accordion>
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
