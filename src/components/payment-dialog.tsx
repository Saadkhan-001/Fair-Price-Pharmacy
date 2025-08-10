
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Eye, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BlurredDialog, BlurredDialogContent, BlurredDialogHeader, BlurredDialogTitle, BlurredDialogFooter } from '@/components/ui/blurred-dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { BillView } from './bill-view';
import type { OrderItem } from '@/app/page';
import { useAppSettings, type BillSettings, type SehatCardPatientInfo } from '@/context/app-settings-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';


export type BillData = {
  order: OrderItem[];
  total: number;
  discount: number;
  billSettings?: BillSettings,
  orderId?: string;
  paymentMethod?: string;
  cashierName?: string;
  sehatCardInfo?: SehatCardPatientInfo;
  receivedBy?: string;
  billTo?: string;
  receivedAmount?: number;
  remainingAmount?: number;
  templateType?: 'general' | 'sehatCard' | 'wholesale';
};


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
  const [isBillViewOpen, setIsBillViewOpen] = useState(false);
  const [billDataForView, setBillDataForView] = useState<BillData | null>(null);
  
  // Sehat Card State
  const [sehatCardInfo, setSehatCardInfo] = useState(initialSehatCardInfo);

  // Wholesale State
  const [receivedBy, setReceivedBy] = useState('');
  const [billTo, setBillTo] = useState('');

  const { settings, setSettings, updateInventory, addSaleRecord } = useAppSettings();
  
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
    setReceivedBy('');
    setBillTo('');
    setIsBillViewOpen(false);
    setBillDataForView(null);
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
        resetLocalState();
    }
  }, [isOpen, settings.paymentMethods, settings.cashiers, paymentMethod, cashierName, resetLocalState]);

  const handlePayment = () => {
    setPaymentStatus('processing');
    const currentOrderId = finalOrderId;
    setOrderId(currentOrderId);
    
    const newInventory = [...settings.inventory];
    order.forEach(orderItem => {
        const productIndex = newInventory.findIndex(p => p.id === orderItem.id);
        if (productIndex !== -1) {
            newInventory[productIndex].stock -= orderItem.quantity;
        }
    });
    updateInventory(newInventory);

    const customerName = isSehatCard ? sehatCardInfo.name : isWholesale ? billTo : 'Walk-in Customer';

    addSaleRecord({
        orderId: currentOrderId,
        date: new Date().toISOString(),
        items: order,
        subtotal: subtotal,
        discount: isSehatCard ? 0 : discount,
        totalAmount: total,
        paymentMethod: isSehatCard ? 'Sehat Card' : paymentMethod,
        cashier: cashierName,
        customerName: customerName,
    });

    const newSettings: any = { nextOrderNumber: settings.nextOrderNumber + 1 };
    
    let finalSehatCardInfo: SehatCardPatientInfo | undefined;
    if (isSehatCard) {
        const newVisitId = `${settings.visitIdPrefix || 'V'}-${settings.nextVisitId}`;
        finalSehatCardInfo = { ...sehatCardInfo, visitNumber: newVisitId };
        newSettings.nextVisitId = settings.nextVisitId + 1;
        newSettings.sehatCardRecords = [...settings.sehatCardRecords, {
            name: finalSehatCardInfo.name,
            phoneNumber: finalSehatCardInfo.phone,
            cnicNumber: finalSehatCardInfo.cnic,
            block: finalSehatCardInfo.block,
            sehatCardNumber: finalSehatCardInfo.sehatCardNumber,
            billNumber: currentOrderId,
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
            billNumber: currentOrderId,
            receivedBy: receivedBy,
            billedTo: billTo,
            date: new Date().toISOString(),
        }];
    }
    
    setSettings(newSettings);
    
    const dataForBill: BillData = {
        order: order,
        total: total,
        discount: isSehatCard ? 0 : discount,
        billSettings: settings[billTemplate],
        orderId: currentOrderId,
        paymentMethod: isSehatCard ? 'Sehat Card' : paymentMethod,
        cashierName: cashierName,
        sehatCardInfo: isSehatCard ? finalSehatCardInfo : undefined,
        receivedBy: isWholesale ? receivedBy : undefined,
        billTo: isWholesale ? billTo : undefined,
        receivedAmount: isWholesale ? cashReceived ?? undefined : undefined,
        remainingAmount: isWholesale ? remainingAmount : undefined,
        templateType: billTemplate,
    };
    
    setBillDataForView(dataForBill);
    
    setTimeout(() => {
      setPaymentStatus('success');
    }, 200);
  };

  const handleNewSale = () => {
    onPaymentSuccess();
    onOpenChange(false);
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

    if (id === 'name' && value) {
        const foundRecord = settings.sehatCardRecords.find(r => r.name.toLowerCase() === value.toLowerCase());
        if (foundRecord) {
            setSehatCardInfo(prev => ({
                ...prev,
                name: foundRecord.name,
                phone: foundRecord.phoneNumber,
                cnic: foundRecord.cnicNumber,
                block: foundRecord.block,
                sehatCardNumber: foundRecord.sehatCardNumber
            }));
        }
    }
  }
  
  const handleWholesaleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { id, value } = e.target;
      if (id === 'billTo') {
          setBillTo(value);
      } else if (id === 'receivedBy') {
          setReceivedBy(value);
      }
  }
  
  const isActionDisabled = () => {
    if (paymentStatus !== 'pending') return true;
    if (isSehatCard && (!sehatCardInfo.name || !sehatCardInfo.cnic || !sehatCardInfo.sehatCardNumber)) return true;
    if (isWholesale && !billTo) return true;
    return false;
  }
  
  const handleViewBill = () => {
      if(billDataForView){
        setIsBillViewOpen(true)
      }
  }

  const handlePrint = () => {
    const content = document.getElementById('printable-bill-content');
    if (!content) return;

    const printWindow = window.open('', '', 'height=800,width=800');
    if (!printWindow) return;

    const billHtml = content.innerHTML;
    const styles = Array.from(document.styleSheets)
      .map(styleSheet => {
        try {
          return Array.from(styleSheet.cssRules)
            .map(rule => rule.cssText)
            .join('');
        } catch (e) {
          return '';
        }
      })
      .join('\n');

    printWindow.document.write('<html><head><title>Print Bill</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(styles);
    printWindow.document.write('@page { size: 80mm auto; margin: 2mm; } body { visibility: visible !important; }');
    printWindow.document.write('</style></head><body>');
    printWindow.document.write(billHtml);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    // Use a timeout to ensure content is loaded before printing
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
  };


  return (
    <>
    <BlurredDialog open={isOpen && !isBillViewOpen} onOpenChange={onOpenChange}>
      <BlurredDialogContent className="max-w-[425px]">
            <BlurredDialogHeader>
              <BlurredDialogTitle className="text-2xl">
                {paymentStatus === 'success' ? 'Payment Successful' : 'Payment'}
              </BlurredDialogTitle>
            </BlurredDialogHeader>
            <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto px-1">
                {paymentStatus !== 'success' && (
                  <div className="text-center px-6">
                      <p className="text-muted-foreground">Total Amount Due</p>
                      <p className="text-4xl font-bold">PKR {total.toFixed(2)}</p>
                  </div>
                )}
                
                <ScrollArea className="h-full px-6">
                 {paymentStatus === 'pending' ? (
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
                    </div>
                  ) : (
                    <div className="text-center p-8">
                      <p className="text-muted-foreground">Order #{orderId} processed.</p>
                    </div>
                  )}
                </ScrollArea>
            </div>
            <BlurredDialogFooter>
                {paymentStatus === 'pending' ? (
                    <Button className="w-full text-lg py-6" onClick={handlePayment} disabled={isActionDisabled()}>
                        {paymentStatus === 'processing' ? 'Processing...' : `Finalize Payment`}
                    </Button>
                ) : paymentStatus === 'success' ? (
                    <div className="flex w-full space-x-4">
                        <Button variant="outline" className="w-full" onClick={handleViewBill}>
                            <Eye className="mr-2 h-4 w-4" /> View Bill
                        </Button>
                        <Button className="w-full" onClick={handleNewSale}>New Sale</Button>
                    </div>
                ) : null}
            </BlurredDialogFooter>
      </BlurredDialogContent>
    </BlurredDialog>

    <BlurredDialog open={isBillViewOpen} onOpenChange={setIsBillViewOpen}>
      <BlurredDialogContent className="max-w-xs p-0">
          <BlurredDialogHeader className="flex flex-row justify-between items-center p-4">
              <BlurredDialogTitle>Bill Preview</BlurredDialogTitle>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
          </BlurredDialogHeader>
          <div className="max-h-[70vh] overflow-y-auto px-2 pb-2">
            <div id="printable-bill-content">
                {billDataForView && <BillView {...billDataForView} />}
            </div>
          </div>
      </BlurredDialogContent>
    </BlurredDialog>
    </>
  );
}
