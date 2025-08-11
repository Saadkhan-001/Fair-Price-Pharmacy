
'use client';

import type { BillSettings } from '@/context/app-settings-context';
import { Separator } from './ui/separator';

type SurgicalItem = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

type SurgicalSet = {
  id: string;
  name: string;
  items: SurgicalItem[];
};

interface SurgicalSetPrintViewProps {
  set: SurgicalSet;
  billSettings: BillSettings;
}

export function SurgicalSetPrintView({ set, billSettings }: SurgicalSetPrintViewProps) {
  const { storeName, address, phone } = billSettings;
  const total = set.items.reduce((acc, item) => acc + item.price, 0);

  return (
    <div className="bg-white p-4 rounded-lg font-mono text-sm text-black w-full" style={{ printColorAdjust: 'exact' }}>
      <div className="text-center mb-4">
        <h2 className="font-bold text-xl uppercase">{storeName}</h2>
        <p className="text-xs">{address}</p>
        <p className="text-xs">{phone}</p>
        <Separator className="my-2 bg-black h-px font-bold" />
        <h3 className="font-bold text-lg">{set.name} - Item List</h3>
        <div className="text-xs text-left">
            <span>Date: {new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' })}</span>
        </div>
      </div>

      <Separator className="my-2 bg-black h-px font-bold" />
      <ul>
        {set.items.map((item) => (
          <li key={item.id} className="flex justify-between my-1">
            <span>{item.name}</span>
            <span>PKR {item.price.toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <Separator className="my-2 bg-black h-px font-bold" />
      <div className="space-y-1">
        <div className="flex justify-between font-bold text-base">
          <span>Total Set Price</span>
          <span>PKR {total.toFixed(2)}</span>
        </div>
      </div>
       <Separator className="my-2 bg-black h-px font-bold" />
        <p className="text-center text-[10px] mt-2 text-gray-500">Developed by Saadkhan +923165794442</p>
    </div>
  );
}
