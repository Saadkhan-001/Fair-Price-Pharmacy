
'use client';

import { useState, useEffect } from 'react';
import type { OrderItem } from '@/app/page';
import { Separator } from './ui/separator';
import { useAppSettings, type BillSettings, type SehatCardPatientInfo, type SehatCardRecord } from '@/context/app-settings-context';
import Image from 'next/image';
import { BarcodeComponent } from './barcode-component';

interface BillViewProps {
  order?: OrderItem[];
  total?: number;
  discount?: number;
  billSettings?: BillSettings,
  orderId?: string;
  paymentMethod?: string;
  cashierName?: string;
  sehatCardInfo?: SehatCardRecord | SehatCardPatientInfo;
  receivedBy?: string;
  billTo?: string;
  receivedAmount?: number;
  remainingAmount?: number;
  templateType?: 'general' | 'sehatCard' | 'wholesale';
}

export function BillView({
  order = [],
  total = 0,
  discount = 0,
  billSettings,
  orderId,
  paymentMethod,
  cashierName,
  sehatCardInfo,
  receivedBy,
  billTo,
  receivedAmount,
  remainingAmount,
  templateType,
}: BillViewProps) {
  const { settings: contextSettings } = useAppSettings();
  const [billDate, setBillDate] = useState('');

  useEffect(() => {
    setBillDate(new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }));
  }, []);

  const settings = billSettings || contextSettings.general;
  const { 
    storeName,
    address,
    phone,
    logoUrl,
    policies,
    footerMessage,
    showBarcode,
  } = settings;
  const orderNumberPrefix = contextSettings.orderNumberPrefix || 'FPP';


  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountPercentage = subtotal > 0 ? (discount / subtotal) * 100 : 0;
  const finalOrderId = orderId || `${orderNumberPrefix}-${Date.now()}`;
  const policyItems = policies?.split('\n').filter(p => p.trim() !== '');

  const shouldShowDiscount = discount > 0 && templateType !== 'sehatCard';

  return (
    <div className="bg-white p-4 rounded-lg font-mono text-sm text-black w-full relative" style={{ printColorAdjust: 'exact' }}>
      {logoUrl && (
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none no-print">
          <Image src={logoUrl} alt="Watermark" layout="fill" objectFit="contain" />
        </div>
      )}
      <div className="relative z-10">
        <div className="text-center mb-4">
          {logoUrl && (
              <div className="flex justify-center mb-2">
                  <Image src={logoUrl} alt={`${storeName} Logo`} width={80} height={80} className="object-contain" />
              </div>
          )}
          <h2 className="font-bold text-xl uppercase">{storeName}</h2>
          <p className="text-xs">{address}</p>
          <p className="text-xs">{phone}</p>
          <Separator className="my-2 bg-black h-px font-bold" />
          <h3 className="font-bold text-lg">BILL</h3>
          <div className="text-xs grid grid-cols-2 text-left">
              <span>Order #: {finalOrderId}</span>
              <span className="text-right">Date: {billDate}</span>
              <span>Cashier: {cashierName || 'Admin'}</span>
              {paymentMethod && <span className="text-right">Paid Via: {paymentMethod}</span>}
          </div>
        </div>

        {sehatCardInfo && (
            <>
                <Separator className="my-2 bg-black h-px font-bold" />
                <div className="text-xs text-left space-y-0.5">
                    <h4 className="font-bold mb-1">Patient Information</h4>
                    <div className="grid grid-cols-2">
                        <span>Name: {sehatCardInfo.name}</span>
                        <span className="text-right">Phone: {'phoneNumber' in sehatCardInfo ? sehatCardInfo.phoneNumber : sehatCardInfo.phone}</span>
                        <span>CNIC: {'cnicNumber' in sehatCardInfo ? sehatCardInfo.cnicNumber : sehatCardInfo.cnic}</span>
                        <span className="text-right">Block: {sehatCardInfo.block}</span>
                        <span>Visit #: {'visitNumber' in sehatCardInfo ? sehatCardInfo.visitNumber : ''}</span>
                        <span className="text-right">Card #: {sehatCardInfo.sehatCardNumber}</span>
                    </div>
                </div>
            </>
        )}
        
        {templateType === 'wholesale' && billTo && (
            <>
                <Separator className="my-2 bg-black h-px font-bold" />
                 <div className="text-xs text-left">
                    <span className="font-bold">Bill To:</span> {billTo}
                </div>
            </>
        )}


        <Separator className="my-2 bg-black h-px font-bold" />
        <ul>
          {order.map((item) => (
            <li key={item.id} className="flex justify-between my-1">
              <span>
                {item.quantity} x {item.name}
              </span>
              <span>PKR {(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <Separator className="my-2 bg-black h-px font-bold" />
        <div className="space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>PKR {subtotal.toFixed(2)}</span>
          </div>
          {shouldShowDiscount && (
              <div className="flex justify-between">
                  <span>Discount ({discountPercentage.toFixed(1)}%)</span>
                  <span>-PKR {discount.toFixed(2)}</span>
              </div>
          )}
          <Separator className="my-1 bg-black h-px font-bold" />
          <div className="flex justify-between font-bold text-base">
            <span>Total</span>
            <span>PKR {total.toFixed(2)}</span>
          </div>
           {templateType === 'wholesale' && typeof receivedAmount === 'number' && (
            <>
                <div className="flex justify-between text-sm">
                    <span>Amount Received</span>
                    <span>PKR {receivedAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold">
                    <span>Remaining Amount</span>
                    <span>PKR {(remainingAmount || 0).toFixed(2)}</span>
                </div>
            </>
           )}
        </div>
        {policyItems && policyItems.length > 0 && (
          <>
              <Separator className="my-2 bg-black h-px font-bold" />
              <div className="text-left p-2 border-t border-b border-black/50">
                  <p className="font-bold mb-1 text-xs text-left">Policies</p>
                   <div className="text-black/80 text-[11px] space-y-0 text-left">
                      {policyItems.map((policy, index) => (
                          <div key={index}>
                              <span>{policy}</span>
                          </div>
                      ))}
                  </div>
              </div>
          </>
        )}
        
        {templateType === 'wholesale' && (
          <div className="mt-8 text-xs">
              <div className="flex justify-between">
                  <div className="text-center">
                      <p>____________________</p>
                      <p>Given by: {cashierName}</p>
                  </div>
                  <div className="text-center">
                      <p>____________________</p>
                      <p>Received by: {receivedBy}</p>
                  </div>
              </div>
          </div>
        )}

        {showBarcode && finalOrderId && (
          <div className='flex justify-center mt-4'>
              <BarcodeComponent value={finalOrderId} height={50} displayValue={false} />
          </div>
        )}
        <p className="text-center text-xs mt-4">{footerMessage}</p>
        <Separator className="my-2 bg-black h-px font-bold" />
        <p className="text-center text-[10px] mt-2 text-gray-500">Developed by Saadkhan +923165794442</p>
      </div>
    </div>
  );
}
