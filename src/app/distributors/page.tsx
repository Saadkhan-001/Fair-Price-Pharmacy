
'use client';

import { useState } from 'react';
import { PlusCircle, Upload, Trash2, MoreHorizontal, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import * as XLSX from 'xlsx';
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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Image from 'next/image';
import { format } from 'date-fns';

type ReceivedStock = {
  id: string;
  medicine: string;
  quantity: number;
  price: number;
};

type DistributionRecord = {
  id: string;
  distributor: string;
  date: string;
  phone: string;
  distributedBy: string;
  items: ReceivedStock[];
};

const initialRecords: DistributionRecord[] = [
  {
    id: 'DIST-001',
    distributor: 'PharmaDistribute Inc.',
    date: new Date().toISOString().split('T')[0],
    phone: '+92 301 1112222',
    distributedBy: 'Mr. Ahmed',
    items: [
      { id: 'item-1', medicine: 'Panadol', quantity: 100, price: 70 },
      { id: 'item-2', medicine: 'Disprin', quantity: 50, price: 45 },
    ],
  },
];


export default function ReceivingPage() {
  const [records, setRecords] = useState<DistributionRecord[]>(initialRecords);
  const { toast } = useToast();
  const { settings } = useAppSettings();

  const handleExportPdf = async () => {
    const doc = new jsPDF();
    let isFirstPage = true;

    for (const record of records) {
        if (!isFirstPage) {
            doc.addPage();
        }
        
        // Header
        if (settings.general.logoUrl) {
            try {
                const response = await fetch(settings.general.logoUrl);
                const blob = await response.blob();
                const reader = new FileReader();
                await new Promise<void>(resolve => {
                    reader.onload = () => {
                        doc.addImage(reader.result as string, 'PNG', 15, 10, 20, 20);
                        resolve();
                    };
                    reader.onerror = () => resolve(); // continue even if image fails
                    reader.readAsDataURL(blob);
                });
            } catch (e) { console.error("Error loading logo for PDF", e); }
        }
        
        doc.setFontSize(20).text(settings.general.storeName, 40, 18);
        doc.setFontSize(10).text(settings.general.address, 40, 24);
        doc.setFontSize(10).text(settings.general.phone, 40, 29);
        doc.setFontSize(16).text('Distribution Form', 14, 45);

        // Record Details
        const details = [
            ['Distributor:', record.distributor],
            ['Date:', format(new Date(record.date), 'PPP')],
            ['Phone:', record.phone],
            ['Distributed By:', record.distributedBy]
        ];
        autoTable(doc, {
            body: details,
            startY: 50,
            theme: 'plain',
            styles: { fontSize: 10 },
            columnStyles: { 0: { fontStyle: 'bold' } },
        });

        // Items Table
        const tableBody = record.items.map(item => [
            item.medicine,
            item.quantity,
            `PKR ${item.price.toFixed(2)}`,
            `PKR ${(item.price * item.quantity).toFixed(2)}`
        ]);
        const totalBill = record.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
        tableBody.push(['', '', 'Total Bill:', `PKR ${totalBill.toFixed(2)}`]);

        autoTable(doc, {
            head: [['Medicine', 'Quantity', 'Price', 'Subtotal']],
            body: tableBody,
            startY: (doc as any).lastAutoTable.finalY + 2,
            theme: 'grid',
            headStyles: { fillColor: [65, 65, 65] },
            didDrawCell: (data) => {
                if (data.row.index === tableBody.length - 1) {
                    doc.setFont(undefined, 'bold');
                }
            },
        });
        
        // Signature
        const finalY = (doc as any).lastAutoTable.finalY;
        doc.setFontSize(10);
        doc.text('____________________', 150, finalY + 20);
        doc.text("Manager's Signature", 152, finalY + 25);
        
        isFirstPage = false;
    }

    doc.save(`Aura-POS-Distribution-Forms-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    toast({ title: 'Success', description: 'Distribution forms exported as a PDF.' });
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords(prevRecords => prevRecords.filter(record => record.id !== recordId));
    toast({
        title: "Record Deleted",
        description: `Record ${recordId} has been successfully deleted.`,
    });
  };

  const handleInputChange = (recordId: string, itemId: string, field: 'medicine' | 'quantity' | 'price', value: string) => {
    setRecords(prevRecords =>
      prevRecords.map(record => {
        if (record.id === recordId) {
          return {
            ...record,
            items: record.items.map(item => {
              if (item.id === itemId) {
                const isNumeric = ['quantity', 'price'].includes(field);
                return { ...item, [field]: isNumeric ? parseFloat(value) || 0 : value };
              }
              return item;
            }),
          };
        }
        return record;
      })
    );
  };
  
  const handleAddNewRecord = () => {
    const newRecordId = `DIST-${String(records.length + 1).padStart(3, '0')}`;
    const newRecord: DistributionRecord = {
        id: newRecordId,
        distributor: 'New Distributor',
        date: new Date().toISOString().split('T')[0],
        phone: '',
        distributedBy: '',
        items: [{ id: `item-${Date.now()}`, medicine: 'New Medicine', quantity: 0, price: 0 }]
    };
    setRecords(prev => [newRecord, ...prev]);
  };

  const handleAddItem = (recordId: string) => {
    setRecords(prevRecords => 
        prevRecords.map(record => {
            if (record.id === recordId) {
                const newItem: ReceivedStock = {
                    id: `item-${Date.now()}`,
                    medicine: 'New Item',
                    quantity: 1,
                    price: 0,
                };
                return { ...record, items: [...record.items, newItem] };
            }
            return record;
        })
    );
  };

  const handleRemoveItem = (recordId: string, itemId: string) => {
    setRecords(prevRecords => 
        prevRecords.map(record => {
            if (record.id === recordId) {
                const newItems = record.items.filter(item => item.id !== itemId);
                return { ...record, items: newItems };
            }
            return record;
        })
    );
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json<any>(worksheet);

          const newInventory = [...settings.inventory];
          let updatedCount = 0;
          
          json.forEach(row => {
            const productName = row['Product Name'] || row['name'];
            const stockToAdd = row['Stock'] || row['stock'] || 0;

            if (productName && stockToAdd > 0) {
              const productIndex = newInventory.findIndex(p => p.name.toLowerCase() === productName.toLowerCase());
              if (productIndex !== -1) {
                newInventory[productIndex].stock += stockToAdd;
                updatedCount++;
              }
            }
          });

          if (updatedCount > 0) {
            toast({
              title: 'Import Successful',
              description: `${updatedCount} products have been updated in the inventory.`,
            });
          } else {
             throw new Error('No matching products found or stock values were invalid.')
          }
        } catch (error: any) {
           toast({
            variant: 'destructive',
            title: 'Import Failed',
            description: error.message || 'Could not import the file. Please check the format.',
          });
        }
      };
      reader.readAsArrayBuffer(file);
      event.target.value = ''; // Reset file input
    }
  };


  return (
    <>
    <div className="flex flex-1 flex-col space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-3xl font-bold tracking-tight">Distribution Form</h2>
        <div className="flex items-center gap-2">
            <Button onClick={handleAddNewRecord}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Record
            </Button>
            <Button asChild variant="outline">
              <label htmlFor="import-file">
                <Upload className="mr-2 h-4 w-4" /> Import Stock
                <input type="file" id="import-file" className="hidden" accept=".xlsx, .xls" onChange={handleImport} />
              </label>
            </Button>
             <Button variant="outline" onClick={handleExportPdf}>
              <Download className="mr-2 h-4 w-4" /> Download PDF
            </Button>
        </div>
      </div>
      
      <div className="space-y-6 printable-area">
      {records.map(record => {
        const totalBill = record.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
        return (
          <div key={record.id} className="printable-card break-inside-avoid">
            <Card>
              <CardHeader className="flex flex-row justify-between items-start">
                <div>
                  <CardTitle>Distribution Form</CardTitle>
                  <CardDescription>Loadsheet for stock received from distributors.</CardDescription>
                </div>
                <div className="no-print">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                                  <Trash2 className="mr-2 h-4 w-4"/> Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                          This action cannot be undone. This will permanently delete the record for {record.distributor}.
                                      </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteRecord(record.id)}>Delete</AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <Input defaultValue={record.distributor} placeholder="Distributor Name"/>
                  <Input defaultValue={record.date} placeholder="Date" type="date"/>
                  <Input defaultValue={record.phone} placeholder="Phone Number"/>
                  <Input defaultValue={record.distributedBy} placeholder="Distributed By"/>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine</TableHead>
                      <TableHead className="text-center">Quantity</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                      <TableHead className="w-[50px] no-print"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {record.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium p-1">
                            <Input
                              type="text"
                              defaultValue={item.medicine}
                              onChange={e => handleInputChange(record.id, item.id, 'medicine', e.target.value)}
                              className="h-8 print:border-none print:bg-transparent print:p-0"
                              placeholder="Medicine Name"
                            />
                        </TableCell>
                        <TableCell className="text-center p-1">
                            <Input
                              type="number"
                              defaultValue={item.quantity}
                              onChange={e => handleInputChange(record.id, item.id, 'quantity', e.target.value)}
                              className="h-8 w-24 mx-auto print:border-none print:bg-transparent print:p-0"
                            />
                        </TableCell>
                        <TableCell className="text-right p-1">
                          <Input
                              type="number"
                              defaultValue={item.price}
                              onChange={e => handleInputChange(record.id, item.id, 'price', e.target.value)}
                              className="h-8 w-24 ml-auto text-right print:border-none print:bg-transparent print:p-0"
                              prefix="PKR "
                            />
                        </TableCell>
                        <TableCell className="text-right">PKR {(item.price * item.quantity).toFixed(2)}</TableCell>
                        <TableCell className="p-1 no-print">
                          <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(record.id, item.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex justify-end mt-4 no-print">
                   <Button variant="outline" size="sm" onClick={() => handleAddItem(record.id)}>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Item
                  </Button>
                </div>
                <div className="flex justify-between items-center mt-6">
                  <div className="text-lg font-bold">Total Bill: PKR {totalBill.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="w-1/4 signature-area hidden print:block">
                    <p className="text-center">____________________</p>
                    <p className="text-center text-sm font-medium">Manager's Signature</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )
      })}
      </div>
    </div>
    </>
  );
}
