
'use client';

import { useState } from 'react';
import { Search, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import { invoices as allInvoices, type Invoice } from '@/lib/invoices';
import { products as allProducts } from '@/lib/products';
import type { OrderItem } from '@/app/page';
import { differenceInDays, parseISO } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

interface ReturnItem extends OrderItem {
  returnQuantity: number;
}

export default function ReturnsPage() {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [foundInvoice, setFoundInvoice] = useState<Invoice | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<ReturnItem[]>([]);
  const { toast } = useToast();
  const { settings, updateInventory } = useAppSettings();

  const handleSearchInvoice = () => {
    const invoice = allInvoices.find(inv => inv.id.toLowerCase() === invoiceNumber.toLowerCase());
    if (invoice) {
        
      const returnPolicyDays = settings.general.returnPolicyDays || 0;
      const daysSinceInvoice = differenceInDays(new Date(), parseISO(invoice.date));

      if (returnPolicyDays > 0 && daysSinceInvoice > returnPolicyDays) {
          toast({
              variant: 'destructive',
              title: 'Return Period Expired',
              description: `This invoice is older than the ${returnPolicyDays}-day return policy.`
          });
          setFoundInvoice(null);
          setInvoiceItems([]);
          return;
      }
        
      setFoundInvoice(invoice);
      // This is a mock-up. In a real app, you'd fetch the items for this invoice.
      // Here, we'll use some products from the main product list.
      const items = allProducts.slice(0, 3).map(p => ({
        ...p,
        quantity: Math.floor(Math.random() * 2) + 1,
        returnQuantity: 0,
      }));
      setInvoiceItems(items);
    } else {
      toast({
        variant: 'destructive',
        title: 'Invoice Not Found',
        description: 'No invoice found with that number.',
      });
      setFoundInvoice(null);
      setInvoiceItems([]);
    }
  };

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    setInvoiceItems(prevItems =>
      prevItems.map(item => {
        if (item.id === productId) {
          const quantity = Math.max(0, Math.min(item.quantity, newQuantity));
          return { ...item, returnQuantity: quantity };
        }
        return item;
      })
    );
  };

  const handleProcessReturn = () => {
    const itemsToReturn = invoiceItems.filter(item => item.returnQuantity > 0);
    if(itemsToReturn.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No Items Selected',
            description: 'Please select items and quantities to return.',
        });
        return;
    }

    const newInventory = [...settings.inventory];
    itemsToReturn.forEach(returnItem => {
        const productIndex = newInventory.findIndex(p => p.id === returnItem.id);
        if(productIndex !== -1) {
            newInventory[productIndex].stock += returnItem.returnQuantity;
        }
    });

    updateInventory(newInventory);

    toast({
        title: 'Return Processed',
        description: `${itemsToReturn.reduce((acc, item) => acc + item.returnQuantity, 0)} item(s) have been returned to stock.`,
    });

    // Reset state
    setInvoiceNumber('');
    setFoundInvoice(null);
    setInvoiceItems([]);
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Process Returns</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Find Invoice</CardTitle>
          <CardDescription>Enter the invoice number to find the sale record.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 max-w-md">
            <Input
              placeholder="e.g., INV-001"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchInvoice()}
            />
            <Button onClick={handleSearchInvoice}>
              <Search className="mr-2 h-4 w-4" /> Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {foundInvoice && (
        <Card>
          <CardHeader>
            <CardTitle>Return Items from Invoice #{foundInvoice.id}</CardTitle>
            <div className="text-sm text-muted-foreground flex gap-4">
               <span>Customer: {foundInvoice.customerName}</span>
               <span>Date: {new Date(foundInvoice.date).toLocaleDateString()}</span>
               <Badge>Within Return Policy</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Return</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-center">Qty Sold</TableHead>
                  <TableHead className="text-center w-[150px]">Qty to Return</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoiceItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Checkbox 
                        checked={item.returnQuantity > 0}
                        onCheckedChange={(checked) => handleQuantityChange(item.id, checked ? item.quantity : 0)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-center">{item.quantity}</TableCell>
                    <TableCell className="text-center">
                       <Input 
                         type="number"
                         value={item.returnQuantity}
                         onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value))}
                         max={item.quantity}
                         min={0}
                         className="w-24 mx-auto"
                       />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex justify-end mt-6">
                <Button onClick={handleProcessReturn}>
                    <Undo2 className="mr-2 h-4 w-4" /> Process Return
                </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
