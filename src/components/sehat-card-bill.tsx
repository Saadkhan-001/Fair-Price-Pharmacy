
'use client';

import type { SehatCardRecord } from '@/context/app-settings-context';
import { useAppSettings } from '@/context/app-settings-context';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Separator } from './ui/separator';

const Barcode = dynamic(() => import('react-barcode'), { ssr: false });

interface SehatCardBillProps {
  record: SehatCardRecord;
}

export function SehatCardBill({ record }: SehatCardBillProps) {
  const { settings } = useAppSettings();
  const { storeName, address, phone, logoUrl, footerMessage, showBarcode } = settings.sehatCard;

  return (
    <div className="bg-white p-6 rounded-lg font-sans text-sm text-black w-full relative">
      {/* Watermark */}
      {logoUrl && (
        <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none z-0">
          <Image src={logoUrl} alt="Watermark" width={400} height={400} className="object-contain" />
        </div>
      )}

      <div className="relative z-10">
        <header className="text-center mb-4">
          {logoUrl && (
            <div className="flex justify-center mb-2">
              <Image src={logoUrl} alt={`${storeName} Logo`} width={100} height={100} className="object-contain" />
            </div>
          )}
          <h1 className="font-bold text-2xl uppercase">{storeName}</h1>
          <p className="text-xs">{address}</p>
          <p className="text-xs">{phone}</p>
        </header>
        
        <Separator className="bg-black/20 my-2" />
        <h2 className="text-center font-bold text-xl my-2 underline">SEHAT CARD PATIENT BILL</h2>
        <Separator className="bg-black/20 my-2" />
        
        <div className="py-2">
            <h3 className="font-bold text-base mb-2">Patient Information</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                <div><span className="font-semibold">Patient Name:</span> {record.name}</div>
                <div><span className="font-semibold">Phone Number:</span> {record.phoneNumber}</div>
                <div><span className="font-semibold">CNIC Number:</span> {record.cnicNumber}</div>
                <div><span className="font-semibold">Block:</span> {record.block}</div>
                <div className="col-span-2"><span className="font-semibold">Sehat Card #:</span> {record.sehatCardNumber}</div>
            </div>
        </div>
        <Separator className="bg-black/20 my-2" />

        <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm my-2">
            <div><span className="font-semibold">Bill Number:</span> {record.billNumber}</div>
            <div><span className="font-semibold">Bill Date:</span> {new Date(record.billDate).toLocaleDateString()}</div>
        </div>
        
        <Separator className="bg-black/20 my-2" />
        
        <div className="py-2">
           <div className="flex justify-between font-bold pb-2 mb-2">
                <span>Medicine Name</span>
                <span>Price</span>
           </div>
            {record.medicines && record.medicines.length > 0 ? (
                record.medicines.map((med, index) => (
                    <div key={index} className="flex justify-between py-1">
                        <span>{med.name}</span>
                        <span>PKR {med.price.toFixed(2)}</span>
                    </div>
                ))
            ) : (
                <div className="text-center text-muted-foreground py-4">No medicines recorded for this bill.</div>
            )}
        </div>
        <Separator className="bg-black/20 my-2" />
        
        <div className="flex justify-end items-center font-bold text-xl my-4">
            <div className="grid grid-cols-2 gap-x-4 w-1/2">
              <span>Total Bill Amount:</span>
              <span className="text-right">PKR {record.billAmount.toFixed(2)}</span>
            </div>
        </div>
        
        <footer className="pt-12 mt-12 text-xs">
            <div className="flex justify-between items-end">
                <div className="text-center w-1/3 pt-4 border-t border-black">
                    <p>Patient Signature</p>
                </div>
                 <div className="text-center w-1/3 pt-4 border-t border-black">
                    <p>Cashier Signature</p>
                </div>
                <div className="text-center w-1/3 pt-4 border-t border-black">
                    <p>Manager Signature</p>
                </div>
            </div>
        </footer>

        <div className="text-center text-xs my-6 space-y-4">
            {showBarcode && record.billNumber && (
                <div className='flex flex-col items-center justify-center gap-2'>
                    <Barcode value={record.billNumber} height={50} displayValue={false} />
                    <p>{footerMessage}</p>
                </div>
            )}
            {!showBarcode && <p>{footerMessage}</p>}
        </div>

        <Separator className="bg-black/20" />
        
        <p className="text-center text-gray-500 mt-4 text-[10px]">
            Developed by Saadkhan +923165794442
        </p>
      </div>
    </div>
  );
}
