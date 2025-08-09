
'use client';

import { useState, useEffect, useCallback } from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { BillView } from './bill-view';
import type { OrderItem } from '@/app/page';
import { useAppSettings, type SehatCardPatientInfo } from '@/context/app-settings-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';
import html2canvas from 'html2canvas';

interface PaymentDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  discount: number;
  order: OrderItem[];
  onPaymentSuccess: () => void;
}

export type BillTemplateType = 'general' | 'sehatCard' | 'wholesale';

const initialSehatCardInfo: Omit<SehatCardPatientInfo, 'visitNumber'> = {
    name: '',
    phone: '',
    cnic: '',
    block: '',
    sehatCardNumber: '',
};

export function PaymentDialog({ isOpen, onOpenChange, total: initialTotal, discount, order, onPaymentSuccess }: PaymentDialogProps) {
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success'>('pending');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [cashierName, setCashierName] = useState<string>('');
  const [billTemplate, setBillTemplate] = useState<BillTemplateType>('general');
  const [cashReceived, setCashReceived] = useState<number | null>(null);
  const [orderId, setOrderId] = useState('');
  const [sehatCardInfo, setSehatCardInfo] = useState(initialSehatCardInfo);
  const [finalSehatCardInfo, setFinalSehatCardInfo] = useState<SehatCardPatientInfo | undefined>();
  const [receivedBy, setReceivedBy] = useState('');
  const [billTo, setBillTo] = useState('');
  const { settings, setSettings, updateInventory, addSaleRecord } = useAppSettings();
  
  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const isWholesale = billTemplate === 'wholesale';
  const isSehatCard = billTemplate === 'sehatCard';
  const total = isSehatCard ? subtotal : initialTotal;
  const remainingAmount = isWholesale ? total - (cashReceived || 0) : 0;
  const finalOrderId = `${settings.orderNumberPrefix || 'FPP'}-${settings.nextOrderNumber}`;

  useEffect(() => {
    if (isOpen) {
        if (settings.paymentMethods.length > 0 && !paymentMethod) {
            setPaymentMethod(settings.paymentMethods[0]);
        }
        if (settings.cashiers.length > 0 && !cashierName) {
            setCashierName(settings.cashiers[0]);
        }
    }
  }, [isOpen, settings.paymentMethods, settings.cashiers, paymentMethod, cashierName]);

  const handlePayment = () => {
    setPaymentStatus('processing');
    setOrderId(finalOrderId);
    
    // Decrement stock and record sales
    const newInventory = [...settings.inventory];
    order.forEach(orderItem => {
        const productIndex = newInventory.findIndex(p => p.id === orderItem.id);
        if (productIndex !== -1) {
            newInventory[productIndex].stock -= orderItem.quantity;
        }

        addSaleRecord({
            orderId: finalOrderId,
            productId: orderItem.id,
            productName: orderItem.name,
            unitsSold: orderItem.quantity,
            totalPrice: orderItem.price * orderItem.quantity,
            date: new Date().toISOString().split('T')[0],
        });
    });
    updateInventory(newInventory);


    const newSettings: any = { nextOrderNumber: settings.nextOrderNumber + 1 };
    
    if (isSehatCard) {
        const newVisitId = `${settings.visitIdPrefix || 'V'}-${settings.nextVisitId}`;
        const finalInfo = { ...sehatCardInfo, visitNumber: newVisitId };
        setFinalSehatCardInfo(finalInfo);
        newSettings.nextVisitId = settings.nextVisitId + 1;
    }
    
    setSettings(newSettings);
    
    setTimeout(() => {
      setPaymentStatus('success');
      onPaymentSuccess();
    }, 200);
  };

  const handleNewSale = () => {
    onOpenChange(false);
    setTimeout(() => {
      setPaymentStatus('pending');
      setCashReceived(null);
      setOrderId('');
      setBillTemplate('general');
      setSehatCardInfo(initialSehatCardInfo);
      setFinalSehatCardInfo(undefined);
      setReceivedBy('');
      setBillTo('');
      if (settings.paymentMethods.length > 0) {
        setPaymentMethod(settings.paymentMethods[0]);
      }
      if (settings.cashiers.length > 0) {
        setCashierName(settings.cashiers[0]);
      }
    }, 300);
  };
  
  const handlePrintReceipt = () => {
    const printContent = document.getElementById('bill-to-print');
    if (printContent) {
      const styles = Array.from(document.styleSheets)
        .map(s => (s.href ? `<link rel="stylesheet" href="${s.href}">` : `<style>${Array.from(s.cssRules).map(r => r.cssText).join('\\n')}</style>`))
        .join('\\n');

      const printWindow = window.open('', '', 'height=600,width=800');
      printWindow?.document.write('<html><head><title>Print Bill</title>');
      printWindow?.document.write(styles);
      printWindow?.document.write('<style>body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }</style>');
      printWindow?.document.write('</head><body>');
      printWindow?.document.write(printContent.innerHTML);
      printWindow?.document.write('</body></html>');
      printWindow?.document.close();
      printWindow?.focus();
      setTimeout(() => {
        printWindow?.print();
        printWindow?.close();
      }, 250);
    } else {
        alert('Could not find receipt to print.');
    }
  };

  const handleSehatCardInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { id, value } = e.target;
      setSehatCardInfo(prev => ({...prev, [id]: value }));
  }

  const change = (paymentMethod?.toLowerCase() === 'cash' && !isWholesale && cashReceived !== null) ? cashReceived - total : 0;
  const isCashPayment = paymentMethod?.toLowerCase() === 'cash' && !isWholesale;
  const selectedBillSettings = settings[billTemplate];
  
  const isActionDisabled = () => {
    if (paymentStatus !== 'pending') return true;
    if (isCashPayment && (cashReceived === null || cashReceived < total)) return true;
    if (isSehatCard && (!sehatCardInfo.name || !sehatCardInfo.cnic || !sehatCardInfo.sehatCardNumber)) return true;
    if (isWholesale && !billTo) return true;
    return false;
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl">
        {paymentStatus === 'pending' || paymentStatus === 'processing' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">Payment</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8 max-h-[70vh]">
                <ScrollArea className="md:col-span-2 pr-6">
                    <div className="text-center mb-4">
                        <p className="text-muted-foreground">Total Amount Due</p>
                        <p className="text-4xl font-bold">PKR {total.toFixed(2)}</p>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="cashier">Cashier</Label>
                                <Select value={cashierName} onValueChange={setCashierName}>
                                    <SelectTrigger id="cashier"><SelectValue placeholder="Select cashier" /></SelectTrigger>
                                    <SelectContent>
                                        {(settings.cashiers || []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="payment-method">Payment Method</Label>
                                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                                    <SelectTrigger id="payment-method"><SelectValue placeholder="Select method" /></SelectTrigger>
                                    <SelectContent>
                                    {(settings.paymentMethods || []).map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="bill-template">Bill Template</Label>
                            <Select value={billTemplate} onValueChange={(v) => setBillTemplate(v as BillTemplateType)}>
                                <SelectTrigger id="bill-template"><SelectValue placeholder="Select template" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="general">General</SelectItem>
                                    <SelectItem value="sehatCard">Sehat Card</SelectItem>
                                    <SelectItem value="wholesale">Wholesale</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {isSehatCard && (
                            <div className="border-t pt-4 mt-4 space-y-2">
                                <h3 className="text-lg font-semibold mb-2">Sehat Card Patient Details</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <Input id="name" placeholder="Patient Name" value={sehatCardInfo.name} onChange={handleSehatCardInfoChange} />
                                    <Input id="phone" placeholder="Phone Number" value={sehatCardInfo.phone} onChange={handleSehatCardInfoChange} />
                                    <Input id="cnic" placeholder="CNIC" value={sehatCardInfo.cnic} onChange={handleSehatCardInfoChange} />
                                    <Input id="block" placeholder="Block" value={sehatCardInfo.block} onChange={handleSehatCardInfoChange} />
                                    <Input id="sehatCardNumber" placeholder="Sehat Card Number" value={sehatCardInfo.sehatCardNumber} />
                                </div>
                            </div>
                        )}
                        {isWholesale && (
                            <div className="border-t pt-4 mt-4 space-y-4">
                                <div>
                                    <Label htmlFor="bill-to">Bill To</Label>
                                    <Input id="bill-to" placeholder="Customer Name (Shop/Doctor)" value={billTo} onChange={(e) => setBillTo(e.target.value)} />
                                </div>
                                <div>
                                    <Label htmlFor="received-by">Received By</Label>
                                    <Input id="received-by" placeholder="Receiver's Name" value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} />
                                </div>
                                <div>
                                    <Label htmlFor="amount-received">Amount Received</Label>
                                    <Input id="amount-received" type="number" placeholder="e.g., 5000.00" value={cashReceived ?? ''} onChange={(e) => setCashReceived(parseFloat(e.target.value) || null)} />
                                </div>
                                {cashReceived !== null && (
                                    <div className="text-center text-lg">
                                        <p>Remaining Amount: <span className="font-bold">PKR {remainingAmount > 0 ? remainingAmount.toFixed(2) : '0.00'}</span></p>
                                    </div>
                                )}
                            </div>
                        )}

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
                            !isSehatCard && !isWholesale && (
                            <div className="mt-4 space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="card-number">Card/Reference Number</Label>
                                    <Input id="card-number" placeholder={paymentMethod?.toLowerCase().includes('card') ? "**** **** **** ****" : "Reference ID"} />
                                </div>
                                {paymentMethod?.toLowerCase() === 'credit card' && (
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
                                )}
                            </div>
                            )
                        )}
                    </div>
                </ScrollArea>
                <div className="md:col-span-3 flex flex-col">
                    <h3 className="text-lg font-semibold text-center mb-2">Bill Preview</h3>
                    <div className="bg-muted/50 p-4 rounded-lg overflow-auto flex-1 flex items-center justify-center">
                        <div className="w-full max-w-sm">
                           <BillView 
                                order={order} 
                                total={total}
                                discount={isSehatCard ? 0 : discount}
                                billSettings={selectedBillSettings}
                                orderId={finalOrderId}
                                paymentMethod={isSehatCard ? 'Sehat Card' : paymentMethod}
                                cashierName={cashierName}
                                sehatCardInfo={isSehatCard ? {...sehatCardInfo, visitNumber: `${settings.visitIdPrefix || 'V'}-${settings.nextVisitId}`} : undefined}
                                receivedBy={isWholesale ? receivedBy : undefined}
                                billTo={isWholesale ? billTo : undefined}
                                receivedAmount={isWholesale ? cashReceived ?? undefined : undefined}
                                remainingAmount={isWholesale ? remainingAmount : undefined}
                                templateType={billTemplate}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <DialogFooter className="mt-4">
                <Button className="w-full text-lg py-6" onClick={handlePayment} disabled={isActionDisabled()}>
                    {paymentStatus === 'processing' ? 'Processing...' : (isCashPayment ? 'Finalize Payment' : `Pay PKR ${total.toFixed(2)}`)}
                </Button>
            </DialogFooter>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
            {isCashPayment && <p className="text-muted-foreground mb-6">Change due: PKR {change > 0 ? change.toFixed(2) : '0.00'}</p>}
            <div id="bill-to-print" className="w-full max-w-sm mx-auto bg-white p-4 rounded-lg border mb-6">
                <BillView 
                  order={order} 
                  total={total}
                  discount={isSehatCard ? 0 : discount}
                  billSettings={selectedBillSettings}
                  orderId={orderId}
                  paymentMethod={isSehatCard ? 'Sehat Card' : paymentMethod}
                  cashierName={cashierName}
                  sehatCardInfo={isSehatCard ? finalSehatCardInfo : undefined}
                  receivedBy={isWholesale ? receivedBy : undefined}
                  billTo={isWholesale ? billTo : undefined}
                  receivedAmount={isWholesale ? cashReceived ?? undefined : undefined}
                  remainingAmount={isWholesale ? remainingAmount : undefined}
                  templateType={billTemplate}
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
