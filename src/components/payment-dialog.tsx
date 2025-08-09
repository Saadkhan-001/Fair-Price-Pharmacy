
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { BillView } from './bill-view';
import type { OrderItem } from '@/app/page';
import { useAppSettings, type SehatCardPatientInfo } from '@/context/app-settings-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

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
  
  // Sehat Card State
  const [sehatCardInfo, setSehatCardInfo] = useState(initialSehatCardInfo);
  const [finalSehatCardInfo, setFinalSehatCardInfo] = useState<SehatCardPatientInfo | undefined>();

  // Wholesale State
  const [receivedBy, setReceivedBy] = useState('');
  const [billTo, setBillTo] = useState('');

  const { settings, setSettings, updateInventory, addSaleRecord, addInvoice } = useAppSettings();
  const { toast } = useToast();
  
  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const isWholesale = billTemplate === 'wholesale';
  const isSehatCard = billTemplate === 'sehatCard';
  const total = isSehatCard ? subtotal : initialTotal;
  const remainingAmount = isWholesale ? total - (cashReceived || 0) : 0;
  const finalOrderId = `${settings.orderNumberPrefix || 'FPP'}-${settings.nextOrderNumber}`;

  const resetLocalState = useCallback(() => {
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
  }, [settings.paymentMethods, settings.cashiers]);

  useEffect(() => {
    if (isOpen) {
        if (settings.paymentMethods.length > 0 && !paymentMethod) {
            setPaymentMethod(settings.paymentMethods[0]);
        }
        if (settings.cashiers.length > 0 && !cashierName) {
            setCashierName(settings.cashiers[0]);
        }
    } else {
        // Reset state when dialog is closed
        resetLocalState();
    }
  }, [isOpen, settings.paymentMethods, settings.cashiers, paymentMethod, cashierName, resetLocalState]);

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
            date: new Date().toISOString(),
        });
    });
    updateInventory(newInventory);

    const newSettings: any = { nextOrderNumber: settings.nextOrderNumber + 1 };
    
    // Add to invoices
    addInvoice({
        id: finalOrderId,
        customerName: isSehatCard ? sehatCardInfo.name : isWholesale ? billTo : 'Walk-in Customer',
        customerEmail: '',
        date: new Date().toISOString(),
        dueDate: new Date().toISOString(),
        amount: total,
        status: (isWholesale && remainingAmount > 0) ? 'Pending' : 'Paid',
    });

    if (isSehatCard) {
        const newVisitId = `${settings.visitIdPrefix || 'V'}-${settings.nextVisitId}`;
        const finalInfo = { ...sehatCardInfo, visitNumber: newVisitId };
        setFinalSehatCardInfo(finalInfo);
        newSettings.nextVisitId = settings.nextVisitId + 1;
        newSettings.sehatCardRecords = [...settings.sehatCardRecords, {
            name: finalInfo.name,
            phoneNumber: finalInfo.phone,
            cnicNumber: finalInfo.cnic,
            block: finalInfo.block,
            sehatCardNumber: finalInfo.sehatCardNumber,
            billNumber: finalOrderId,
            billAmount: total,
            billDate: new Date().toISOString(),
            medicines: order.map(item => ({ name: item.name, price: item.price * item.quantity })),
        }];
    }

    if (isWholesale) {
        newSettings.wholesaleRecords = [...settings.wholesaleRecords, {
            medicines: order.map(item => item.name).join(', '),
            units: order.reduce((acc, item) => acc + item.quantity, 0),
            totalAmount: total,
            paidAmount: cashReceived || 0,
            billNumber: finalOrderId,
            receivedBy: receivedBy,
            billedTo: billTo,
            date: new Date().toISOString(),
        }];
    }
    
    setSettings(newSettings);
    
    setTimeout(() => {
      setPaymentStatus('success');
    }, 200);
  };

  const handleNewSale = () => {
    onPaymentSuccess();
    onOpenChange(false);
  };
  
  const handlePrintReceipt = () => {
    const billContent = document.getElementById('bill-to-print-dialog');
    if (billContent) {
        const printWindow = window.open('', '_blank', 'height=800,width=800');
        if (printWindow) {
            printWindow.document.write('<html><head><title>Print Bill</title>');
            // Copy styles
            Array.from(document.styleSheets).forEach(styleSheet => {
                if (styleSheet.href) {
                    const link = printWindow.document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = styleSheet.href;
                    printWindow.document.head.appendChild(link);
                } else if (styleSheet.cssRules) {
                    const style = printWindow.document.createElement('style');
                    style.textContent = Array.from(styleSheet.cssRules).map(rule => rule.cssText).join('');
                    printWindow.document.head.appendChild(style);
                }
            });
            printWindow.document.write('<style>body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 20px; }</style>');
            printWindow.document.write('</head><body>');
            printWindow.document.write(billContent.innerHTML);
            printWindow.document.write('</body></html>');
            printWindow.document.close();

            const doPrint = () => {
                printWindow.focus();
                printWindow.print();
                printWindow.close();
            };

            // Use onload for external stylesheets, with a timeout fallback
            let loadedStyles = 0;
            const styleSheets = Array.from(document.styleSheets).filter(s => s.href);
            if(styleSheets.length === 0) {
                doPrint();
                return;
            }

            const links = printWindow.document.head.getElementsByTagName('link');
            Array.from(links).forEach(link => {
                link.onload = () => {
                    loadedStyles++;
                    if (loadedStyles === styleSheets.length) {
                        doPrint();
                    }
                };
                 link.onerror = () => { // Handle potential loading errors
                    loadedStyles++;
                    if (loadedStyles === styleSheets.length) {
                        doPrint();
                    }
                };
            });

             // Fallback timeout in case onload events don't fire
            setTimeout(() => {
                if (!printWindow.closed) {
                   doPrint();
                }
            }, 1000);
        } else {
            toast({ variant: 'destructive', title: 'Print Error', description: 'Could not open print window. Please check your browser settings.' });
        }
    } else {
        toast({ variant: 'destructive', title: 'Print Error', description: 'Could not find bill content to print.' });
    }
  };

  const handlePaymentMethodChange = (value: string) => {
    setPaymentMethod(value);
    if (value === 'Sehat Card') {
      setBillTemplate('sehatCard');
    } else {
      setBillTemplate('general');
    }
  };


  const handleSehatCardInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { id, value } = e.target;
      setSehatCardInfo(prev => ({...prev, [id]: value }));
  }
  
  const handleWholesaleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { id, value } = e.target;
      if (id === 'billTo') {
          setBillTo(value);
      } else if (id === 'receivedBy') {
          setReceivedBy(value);
      }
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
      <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl">
                Payment
              </DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto px-1">
                <div className="text-center px-6">
                    <p className="text-muted-foreground">Total Amount Due</p>
                    <p className="text-4xl font-bold">PKR {total.toFixed(2)}</p>
                </div>
                
                <ScrollArea className="h-full px-6">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="cashier">Cashier</Label>
                            <Select value={cashierName} onValueChange={setCashierName} disabled={paymentStatus !== 'pending'}>
                            <SelectTrigger id="cashier"><SelectValue placeholder="Select cashier" /></SelectTrigger>
                            <SelectContent>
                                {(settings.cashiers || []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="payment-method">Paid Via</Label>
                            <Select value={paymentMethod} onValueChange={handlePaymentMethodChange} disabled={paymentStatus !== 'pending'}>
                            <SelectTrigger id="payment-method"><SelectValue placeholder="Select method" /></SelectTrigger>
                            <SelectContent>
                                {(settings.paymentMethods || []).map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                            </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bill-template">Bill Template</Label>
                        <Select value={billTemplate} onValueChange={(v) => setBillTemplate(v as BillTemplateType)} disabled={paymentStatus !== 'pending' || paymentMethod === 'Sehat Card'}>
                            <SelectTrigger id="bill-template"><SelectValue placeholder="Select template" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="general">General</SelectItem>
                                {paymentMethod === 'Sehat Card' && <SelectItem value="sehatCard">Sehat Card</SelectItem>}
                                <SelectItem value="wholesale">Wholesale</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {isSehatCard && (
                        <div className="border-t pt-4 mt-4 space-y-4">
                            <h3 className="text-lg font-semibold">Sehat Card Patient Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <Input id="name" placeholder="Patient Name" value={sehatCardInfo.name} onChange={handleSehatCardInfoChange} disabled={paymentStatus !== 'pending'} />
                                <Input id="phone" placeholder="Phone Number" value={sehatCardInfo.phone} onChange={handleSehatCardInfoChange} disabled={paymentStatus !== 'pending'} />
                                <Input id="cnic" placeholder="CNIC" value={sehatCardInfo.cnic} onChange={handleSehatCardInfoChange} disabled={paymentStatus !== 'pending'} />
                                <Input id="block" placeholder="Block" value={sehatCardInfo.block} onChange={handleSehatCardInfoChange} disabled={paymentStatus !== 'pending'} />
                                <Input className="col-span-2" id="sehatCardNumber" placeholder="Sehat Card Number" value={sehatCardInfo.sehatCardNumber} onChange={handleSehatCardInfoChange} disabled={paymentStatus !== 'pending'} />
                            </div>
                        </div>
                    )}
                    {isWholesale && (
                        <div className="border-t pt-4 mt-4 space-y-4">
                            <h3 className="text-lg font-semibold">Wholesale Details</h3>
                            <Input id="billTo" placeholder="Bill To (Customer Name)" value={billTo} onChange={handleWholesaleInfoChange} disabled={paymentStatus !== 'pending'} />
                            <Input id="receivedBy" placeholder="Received By" value={receivedBy} onChange={handleWholesaleInfoChange} disabled={paymentStatus !== 'pending'} />
                            <Input id="amount-received" type="number" placeholder="Amount Received" value={cashReceived ?? ''} onChange={(e) => setCashReceived(parseFloat(e.target.value) || null)} disabled={paymentStatus !== 'pending'} />
                            {cashReceived !== null && (
                            <div className="text-center text-lg">
                                <p>Remaining Amount: <span className="font-bold">PKR {remainingAmount > 0 ? remainingAmount.toFixed(2) : '0.00'}</span></p>
                            </div>
                            )}
                        </div>
                    )}
                    {isCashPayment && (
                        <div className="border-t pt-4 mt-4 space-y-2">
                            <Label htmlFor="cash-received">Cash Received</Label>
                            <Input id="cash-received" type="number" placeholder="e.g., 5000.00" value={cashReceived ?? ''} onChange={(e) => setCashReceived(parseFloat(e.target.value) || null)} disabled={paymentStatus !== 'pending'} />
                            {cashReceived !== null && (
                            <div className="text-center text-lg">
                                <p>Change Due: <span className="font-bold">PKR {change > 0 ? change.toFixed(2) : '0.00'}</span></p>
                            </div>
                            )}
                        </div>
                    )}
                </div>
                </ScrollArea>
            </div>
            <DialogFooter>
                {paymentStatus === 'pending' ? (
                    <Button className="w-full text-lg py-6" onClick={handlePayment} disabled={isActionDisabled()}>
                        {paymentStatus === 'processing' ? 'Processing...' : `Finalize Payment`}
                    </Button>
                ) : paymentStatus === 'success' ? (
                    <div className="flex w-full space-x-4">
                        <Button variant="outline" className="w-full" onClick={handlePrintReceipt}>
                            <Printer className="mr-2 h-4 w-4" /> Print Bill
                        </Button>
                        <Button className="w-full" onClick={handleNewSale}>New Sale</Button>
                    </div>
                ) : null}
            </DialogFooter>
             {/* Hidden div for printing */}
            <div className="hidden">
              <div id="bill-to-print-dialog">
                {paymentStatus === 'success' && (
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
                )}
              </div>
            </div>
      </DialogContent>
    </Dialog>
  );
}

    