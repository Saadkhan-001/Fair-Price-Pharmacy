'use client';

import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { BillView } from './bill-view';
import type { OrderItem } from '@/app/page';
import { useAppSettings } from '@/context/app-settings-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface PaymentDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  discount: number;
  order: OrderItem[];
  onPaymentSuccess: () => void;
}

export function PaymentDialog({ isOpen, onOpenChange, total, discount, order, onPaymentSuccess }: PaymentDialogProps) {
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success'>('pending');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [cashierName, setCashierName] = useState<string>('');
  const [cashReceived, setCashReceived] = useState<number | null>(null);
  const [orderId, setOrderId] = useState('');
  const [customBarcode, setCustomBarcode] = useState('');
  const { settings } = useAppSettings();

  useState(() => {
    if (settings.paymentMethods.length > 0) {
        setPaymentMethod(settings.paymentMethods[0]);
    }
    if (settings.cashiers.length > 0) {
        setCashierName(settings.cashiers[0]);
    }
  });

  const handlePayment = () => {
    // In a real app, this would involve API calls to a payment provider.
    // Generate a unique order ID for the barcode
    const newOrderId = `ORD-${Date.now()}`;
    setOrderId(newOrderId); 
    setCustomBarcode(newOrderId);
    setTimeout(() => {
      setPaymentStatus('success');
      onPaymentSuccess();
    }, 1000);
  };

  const handleNewSale = () => {
    onOpenChange(false);
    // Use a timeout to allow the dialog to close before resetting state
    setTimeout(() => {
      setPaymentStatus('pending');
      setCashReceived(null);
      setOrderId('');
      setCustomBarcode('');
      if (settings.paymentMethods.length > 0) {
        setPaymentMethod(settings.paymentMethods[0]);
      }
      if (settings.cashiers.length > 0) {
        setCashierName(settings.cashiers[0]);
      }
    }, 300);
  };
  
  const handlePrintReceipt = () => {
    // In a real app, this would trigger the browser's print dialog
    const printContent = document.getElementById('bill-to-print');
    if (printContent) {
      const originalContents = document.body.innerHTML;
      document.body.innerHTML = printContent.innerHTML;
      window.print();
      document.body.innerHTML = originalContents;
      // location.reload(); // To restore event listeners
    } else {
        alert('Could not find receipt to print.');
    }
  };

  const change = cashReceived !== null ? cashReceived - total : 0;
  const isCashPayment = paymentMethod?.toLowerCase() === 'cash';


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        {paymentStatus === 'pending' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">Payment</DialogTitle>
            </DialogHeader>
            <div className="text-center mb-4">
              <p className="text-muted-foreground">Total Amount Due</p>
              <p className="text-4xl font-bold">PKR {total.toFixed(2)}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="cashier">Cashier</Label>
                    <Select value={cashierName} onValueChange={setCashierName}>
                        <SelectTrigger id="cashier">
                            <SelectValue placeholder="Select cashier" />
                        </SelectTrigger>
                        <SelectContent>
                            {settings.cashiers.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment-method">Payment Method</Label>
                     <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                        <SelectTrigger id="payment-method">
                            <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                           {settings.paymentMethods.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {isCashPayment ? (
                 <div className="mt-4 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="cash-received">Cash Received</Label>
                        <Input id="cash-received" type="number" placeholder="e.g., 5000.00" value={cashReceived ?? ''} onChange={(e) => setCashReceived(parseFloat(e.target.value) || null)} />
                    </div>
                    {cashReceived !== null && (
                        <div className="text-center text-lg">
                            <p>Change Due: <span className="font-bold">PKR {change > 0 ? change.toFixed(2) : '0.00'}</span></p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="mt-4 space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="card-number">Card Number</Label>
                        <Input id="card-number" placeholder="**** **** **** ****" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="expiry">Expiry</Label>
                            <Input id="expiry" placeholder="MM/YY" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cvc">CVC</Label>
                            <Input id="cvc" placeholder="***" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="zip">ZIP</Label>
                            <Input id="zip" placeholder="12345" />
                        </div>
                    </div>
                </div>
            )}
            <Button className="w-full text-lg py-6 mt-4" onClick={handlePayment} disabled={isCashPayment && (cashReceived === null || cashReceived < total)}>
                {isCashPayment ? 'Finalize Payment' : `Pay PKR ${total.toFixed(2)}`}
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
            {isCashPayment && <p className="text-muted-foreground mb-6">Change due: PKR {change > 0 ? change.toFixed(2) : '0.00'}</p>}
             <div className="w-full space-y-2 mb-4">
                <Label htmlFor="custom-barcode">Custom Barcode Text</Label>
                <div className="flex space-x-2">
                    <Input id="custom-barcode" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Enter text for barcode" />
                    <Button onClick={() => setCustomBarcode(orderId)}>Set Barcode</Button>
                </div>
            </div>
            <div id="bill-to-print" className="w-full max-w-sm mx-auto bg-background/50 p-4 rounded-lg border-dashed border mb-6">
                <BillView 
                  order={order} 
                  total={total}
                  discount={discount}
                  storeSettings={settings}
                  orderId={customBarcode}
                  paymentMethod={paymentMethod}
                  cashierName={cashierName}
                />
            </div>
            <div className="flex w-full space-x-4">
              <Button variant="outline" className="w-full" onClick={handlePrintReceipt}>Print Bill</Button>
              <Button className="w-full" onClick={handleNewSale}>New Sale</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
