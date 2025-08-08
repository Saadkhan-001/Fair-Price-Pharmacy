
'use client';

import { useState, useEffect, useCallback } from 'react';
import { PlusCircle, Printer, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { add, differenceInDays, format, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import { PrintLabelsDialog } from '@/components/print-labels-dialog';
import type { Product } from '@/lib/products';

export default function InventoryPage() {
  const { settings, isLoaded, updateInventory } = useAppSettings();
  const [clientLoaded, setClientLoaded] = useState(false);
  const [isPrintDialogOpen, setPrintDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setClientLoaded(true);
  }, []);

  const getStockStatus = (stock: number) => {
    if (stock < 10) return { variant: 'destructive', text: 'Low Stock' };
    if (stock < 50) return { variant: 'secondary', text: 'Restock Soon' };
    return { variant: 'default', text: 'In Stock' };
  };

  const getExpiryStatus = (expiryDate: string) => {
    if (!expiryDate) return { variant: 'outline', text: 'N/A' };
    const daysUntilExpiry = differenceInDays(parseISO(expiryDate), new Date());
    if (daysUntilExpiry < 0) return { variant: 'destructive', text: `Expired` };
    if (daysUntilExpiry <= 30) return { variant: 'destructive', text: `Expires in ${daysUntilExpiry}d` };
    return { variant: 'default', text: format(parseISO(expiryDate), 'MMM yyyy') };
  };

  const handleExport = useCallback(() => {
    const worksheet = XLSX.utils.json_to_sheet(settings.inventory);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
    XLSX.writeFile(workbook, 'inventory.xlsx');
     toast({
      title: 'Success',
      description: 'Inventory data has been exported.',
    });
  }, [settings.inventory, toast]);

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
          const json = XLSX.utils.sheet_to_json<Product>(worksheet);
          
          // Basic validation
          if(json.length > 0 && 'name' in json[0] && 'price' in json[0] && 'stock' in json[0]) {
            updateInventory(json);
            toast({
              title: 'Import Successful',
              description: `${json.length} products have been imported/updated.`,
            });
          } else {
             throw new Error('Invalid file format. Make sure columns include name, price, and stock.')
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
    }
  };

  if (!isLoaded || !clientLoaded) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
        <p>Loading inventory...</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button asChild variant="outline">
              <label htmlFor="import-file">
                <Upload className="mr-2 h-4 w-4" /> Import
                <input type="file" id="import-file" className="hidden" accept=".xlsx, .xls" onChange={handleImport} />
              </label>
            </Button>
            <Button onClick={() => setPrintDialogOpen(true)}>
              <Printer className="mr-2 h-4 w-4" /> Print Labels
            </Button>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Product
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Product Stock Levels</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Batch #</TableHead>
                  <TableHead className="text-right">Price (PKR)</TableHead>
                  <TableHead className="text-center">Stock</TableHead>
                  <TableHead>Stock Status</TableHead>
                  <TableHead>Expiry</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings.inventory.map((product) => {
                  const stockStatus = getStockStatus(product.stock);
                  const expiryStatus = getExpiryStatus(product.expiryDate);
                  const rowClass = stockStatus.variant === 'destructive' || expiryStatus.variant === 'destructive'
                      ? 'bg-destructive/10 hover:bg-destructive/20'
                      : '';

                  return (
                    <TableRow key={product.id} className={rowClass}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>{product.batchNumber}</TableCell>
                      <TableCell className="text-right">{product.price.toFixed(2)}</TableCell>
                      <TableCell className="text-center">{product.stock}</TableCell>
                      <TableCell>
                        <Badge variant={stockStatus.variant}>
                          {stockStatus.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={expiryStatus.variant}>
                          {expiryStatus.text}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <PrintLabelsDialog 
        isOpen={isPrintDialogOpen}
        onOpenChange={setPrintDialogOpen}
        products={settings.inventory}
      />
    </>
  );
}
