
'use client';

import { useState, useEffect } from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { add, differenceInDays, format, parseISO } from 'date-fns';

export default function InventoryPage() {
  const { settings, isLoaded } = useAppSettings();
  const [clientLoaded, setClientLoaded] = useState(false);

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

  if (!isLoaded || !clientLoaded) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
        <p>Loading inventory...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Product
        </Button>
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
  );
}
