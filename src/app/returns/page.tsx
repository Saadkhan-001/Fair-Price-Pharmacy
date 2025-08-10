
'use client';

import { useState, useMemo } from 'react';
import { Search, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import type { SalesRecord } from '@/context/app-settings-context';
import type { OrderItem } from '@/app/page';
import { differenceInDays, parseISO } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

interface ReturnItem extends OrderItem {
  returnQuantity: number;
}

export default function ReturnsPage() {
  const [orderId, setOrderId] = useState('');
  const [foundSale, setFoundSale] = useState<SalesRecord | null>(null);
  const [returnItems, setReturnItems] = useState<ReturnItem[]>([]);
  const [returnReason, setReturnReason] = useState('');
  const { toast } = useToast();
  const { settings, updateInventory, addReturnRecord } = useAppSettings();

  const handleSearchInvoice = () => {
    const sale = settings.sales.find(s => s.orderId.toLowerCase() === orderId.toLowerCase());
    
    if (sale) {
      if (sale.returnInfo?.status === 'Fully Returned') {
         toast({
              variant: 'destructive',
              title: 'Already Returned',
              description: `This order has already been fully returned.`
          });
          setFoundSale(null);
          setReturnItems([]);
          return;
      }

      const returnPolicyDays = settings.general.returnPolicyDays || 0;
      const daysSinceSale = differenceInDays(new Date(), parseISO(sale.date));

      if (returnPolicyDays > 0 && daysSinceSale > returnPolicyDays) {
          toast({
              variant: 'destructive',
              title: 'Return Period Expired',
              description: `This sale is older than the ${returnPolicyDays}-day return policy.`
          });
          setFoundSale(null);
          setReturnItems([]);
          return;
      }
        
      setFoundSale(sale);
      const items: ReturnItem[] = sale.items.map(item => ({
        ...item,
        returnQuantity: 0,
      }));
      setReturnItems(items);
      setReturnReason('');

    } else {
      toast({
        variant: 'destructive',
        title: 'Order Not Found',
        description: 'No order found with that ID.',
      });
      setFoundSale(null);
      setReturnItems([]);
    }
  };

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    setReturnItems(prevItems =>
      prevItems.map(item => {
        if (item.id === productId) {
          const originalItem = foundSale?.items.find(i => i.id === productId);
          const originalQuantity = originalItem?.quantity || 0;
          const quantity = Math.max(0, Math.min(originalQuantity, newQuantity));
          return { ...item, returnQuantity: quantity };
        }
        return item;
      })
    );
  };
  
  const totalReturnValue = useMemo(() => {
    return returnItems.reduce((acc, item) => acc + (item.price * item.returnQuantity), 0);
  }, [returnItems]);
  
  const restockingFee = useMemo(() => totalReturnValue * 0.05, [totalReturnValue]);
  const finalRefundAmount = useMemo(() => totalReturnValue - restockingFee, [totalReturnValue, restockingFee]);


  const handleProcessReturn = () => {
    if (!foundSale) return;

    const itemsToReturn = returnItems
      .filter(item => item.returnQuantity > 0)
      .map(item => ({...item, quantity: item.returnQuantity}));

    if (itemsToReturn.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No Items Selected',
            description: 'Please select items and quantities to return.',
        });
        return;
    }
    
    if (!returnReason.trim()) {
        toast({
            variant: 'destructive',
            title: 'Reason Required',
            description: 'Please provide a reason for the return.',
        });
        return;
    }

    // 1. Update stock levels
    const newInventory = [...settings.inventory];
    itemsToReturn.forEach(returnItem => {
        const productIndex = newInventory.findIndex(p => p.id === returnItem.id);
        if(productIndex !== -1) {
            newInventory[productIndex].stock += returnItem.quantity;
        }
    });
    updateInventory(newInventory);

    // 2. Create return record and update original sale
    addReturnRecord(
      {
        originalOrderId: foundSale.orderId,
        date: new Date().toISOString(),
        items: itemsToReturn,
        reason: returnReason.trim(),
        refundedAmount: finalRefundAmount,
      },
      foundSale,
      finalRefundAmount
    );

    toast({
        title: 'Return Processed Successfully',
        description: `Refund of PKR ${finalRefundAmount.toFixed(2)} processed for order ${foundSale.orderId}.`,
    });

    // Reset state
    setOrderId('');
    setFoundSale(null);
    setReturnItems([]);
    setReturnReason('');
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Process Returns</h2>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
            <Card>
                <CardHeader>
                <CardTitle>Find Order</CardTitle>
                <CardDescription>Enter the Order ID from the customer's receipt to find the sale record.</CardDescription>
                </CardHeader>
                <CardContent>
                <div className="flex items-center gap-4 max-w-md">
                    <Input
                    placeholder="e.g., FPP-123"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearchInvoice()}
                    />
                    <Button onClick={handleSearchInvoice}>
                    <Search className="mr-2 h-4 w-4" /> Search
                    </Button>
                </div>
                </CardContent>
            </Card>

            {foundSale && (
                <Card>
                    <CardHeader>
                        <CardTitle>Return Items from Order #{foundSale.orderId}</CardTitle>
                        <div className="text-sm text-muted-foreground flex gap-4">
                        <span>Customer: {foundSale.customerName}</span>
                        <span>Date: {new Date(foundSale.date).toLocaleDateString()}</span>
                        {foundSale.returnInfo ? 
                            <Badge variant="destructive">{foundSale.returnInfo.status}</Badge> 
                            : <Badge>Within Return Policy</Badge>
                        }
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead className="w-[80px]">Return</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-center">Qty Sold</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-center w-[150px]">Qty to Return</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {returnItems.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell>
                                <Checkbox 
                                    checked={item.returnQuantity > 0}
                                    onCheckedChange={(checked) => handleQuantityChange(item.id, checked ? item.quantity : 0)}
                                />
                                </TableCell>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="text-center">{item.quantity}</TableCell>
                                <TableCell className="text-right">PKR {item.price.toFixed(2)}</TableCell>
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
                        <div className="mt-6 space-y-2">
                            <Label htmlFor="return-reason" className="font-semibold">Reason for Return</Label>
                            <Textarea 
                                id="return-reason"
                                placeholder="e.g., Customer changed their mind, wrong item purchased, etc."
                                value={returnReason}
                                onChange={(e) => setReturnReason(e.target.value)}
                                className="mt-2"
                            />
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
        
        <div className="lg:col-span-1">
            <Card className="sticky top-20">
                <CardHeader>
                    <CardTitle>Refund Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {foundSale ? (
                        <>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Original Invoice Total</span>
                                <span>PKR {foundSale.totalAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Value of Returned Items</span>
                                <span>PKR {totalReturnValue.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">5% Restocking Fee</span>
                                <span className="text-destructive">- PKR {restockingFee.toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between text-lg font-bold">
                                <span>Amount to Refund</span>
                                <span>PKR {finalRefundAmount.toFixed(2)}</span>
                            </div>
                            <Button className="w-full" onClick={handleProcessReturn} disabled={totalReturnValue <= 0 || !returnReason.trim()}>
                                <Undo2 className="mr-2 h-4 w-4" /> Process Refund
                            </Button>
                        </>
                    ) : (
                        <div className="text-center text-muted-foreground py-10">
                            Search for an order to see the refund summary.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
