
'use client';

import { useState, useRef, Component } from 'react';
import { PlusCircle, Printer, Upload, Trash2, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import type { Product } from '@/lib/products';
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
import { PrintTrigger } from '@/components/print-trigger';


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


class PrintableCard extends Component<{ record: DistributionRecord }> {
  render() {
    const { record } = this.props;
    const totalBill = record.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    return (
       <Card className="printable-card-content w-[80mm] p-2 bg-white text-black font-mono text-xs">
            <CardHeader className="p-0 text-center mb-2">
              <CardTitle className="text-base font-bold">Distribution Form</CardTitle>
              <CardDescription className="text-xs">Stock Received</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 gap-x-2 mb-2">
                <div className="font-medium">Distributor: {record.distributor}</div>
                <div className="font-medium">Date: {record.date}</div>
                <div className="font-medium">Phone: {record.phone}</div>
                <div className="font-medium">Distributed By: {record.distributedBy}</div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="h-auto p-1">Medicine</TableHead>
                    <TableHead className="h-auto p-1 text-center">Qty</TableHead>
                    <TableHead className="h-auto p-1 text-right">Price</TableHead>
                    <TableHead className="h-auto p-1 text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {record.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium p-1">{item.medicine}</TableCell>
                      <TableCell className="text-center p-1">{item.quantity}</TableCell>
                      <TableCell className="text-right p-1">{item.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right p-1">{(item.price * item.quantity).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex justify-between items-center mt-4 border-t border-black pt-2">
                <div className="text-base font-bold">Total: PKR {totalBill.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
               <div className="w-full mt-8">
                  <p className="text-center pt-8 border-t border-black">____________________</p>
                  <p className="text-center text-sm font-medium">Manager's Signature</p>
                </div>
            </CardContent>
          </Card>
    );
  }
}


export default function ReceivingPage() {
  const [records, setRecords] = useState<DistributionRecord[]>(initialRecords);
  const { toast } = useToast();
  const { updateInventory, settings } = useAppSettings();
  const printRefs = useRef<Record<string, React.ReactInstance | null>>({});
  const allRecordsRef = useRef<HTMLDivElement>(null);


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
            updateInventory(newInventory);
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
      <div className="flex items-center justify-between">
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
             <PrintTrigger
                trigger={
                    <Button variant="outline">
                        <Printer className="mr-2 h-4 w-4" /> Print All
                    </Button>
                }
                content={() => allRecordsRef.current}
             />
        </div>
      </div>
      
      <div className="space-y-6">
      {records.map(record => {
        const totalBill = record.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
        return (
          <div key={record.id}>
            <Card>
              <CardHeader className="flex flex-row justify-between items-start">
                <div>
                  <CardTitle>Distribution Form</CardTitle>
                  <CardDescription>Loadsheet for stock received from distributors.</CardDescription>
                </div>
                <div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <PrintTrigger
                              trigger={
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                      <Printer className="mr-2 h-4 w-4"/> Print
                                  </DropdownMenuItem>
                              }
                              content={() => printRefs.current[record.id]}
                            />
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
                      <TableHead className="w-[50px]"></TableHead>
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
                              className="h-8"
                              placeholder="Medicine Name"
                            />
                        </TableCell>
                        <TableCell className="text-center p-1">
                            <Input
                              type="number"
                              defaultValue={item.quantity}
                              onChange={e => handleInputChange(record.id, item.id, 'quantity', e.target.value)}
                              className="h-8 w-24 mx-auto"
                            />
                        </TableCell>
                        <TableCell className="text-right p-1">
                          <Input
                              type="number"
                              defaultValue={item.price}
                              onChange={e => handleInputChange(record.id, item.id, 'price', e.target.value)}
                              className="h-8 w-24 ml-auto text-right"
                              prefix="PKR "
                            />
                        </TableCell>
                        <TableCell className="text-right">PKR {(item.price * item.quantity).toFixed(2)}</TableCell>
                        <TableCell className="p-1">
                          <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(record.id, item.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex justify-end mt-4">
                   <Button variant="outline" size="sm" onClick={() => handleAddItem(record.id)}>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Item
                  </Button>
                </div>
                <div className="flex justify-between items-center mt-6">
                  <div className="text-lg font-bold">Total Bill: PKR {totalBill.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        )
      })}
      </div>
    </div>
    
    <div className="print-only-content">
       <div ref={allRecordsRef}>
         {records.map(record => <PrintableCard key={`print-all-${record.id}`} record={record} />)}
       </div>
       {records.map(record => (
          <div key={`print-single-${record.id}`} ref={(el) => (printRefs.current[record.id] = el)}>
             <PrintableCard record={record} />
          </div>
        ))}
    </div>
    </>
  );
}
