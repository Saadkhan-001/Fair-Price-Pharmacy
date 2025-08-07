import type { OrderItem } from '@/app/page';
import { Separator } from './ui/separator';
import { useAppSettings } from '@/context/app-settings-context';
import Barcode from 'react-barcode';
import Image from 'next/image';

interface BillViewProps {
  order: OrderItem[];
  total: number;
  discount?: number;
  storeSettings?: {
      storeName: string;
      address: string;
      phone: string;
      logoUrl?: string;
      policies?: string;
      footerMessage?: string;
      showBarcode?: boolean;
      orderNumberPrefix?: string;
  };
  orderId?: string;
  paymentMethod?: string;
  cashierName?: string;
}

export function BillView({
  order,
  total,
  discount = 0,
  storeSettings,
  orderId,
  paymentMethod,
  cashierName
}: BillViewProps) {
  const { settings: contextSettings } = useAppSettings();

  const settings = storeSettings || contextSettings;
  const { 
    storeName = 'Fair Price Pharmacy',
    address = '123 Pharmacy Lane, Medical City',
    phone = '+92 300 1234567',
    logoUrl,
    policies,
    footerMessage = 'Thank you for your visit!',
    showBarcode = true,
    orderNumberPrefix = 'FPP',
  } = settings;

  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountPercentage = subtotal > 0 ? (discount / subtotal) * 100 : 0;
  const billDate = new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' });
  const finalOrderId = orderId || `${orderNumberPrefix}-${Date.now()}`;
  const policyItems = policies?.split('\n').filter(p => p.trim() !== '');

  return (
    <div className="bg-background p-4 rounded-lg font-mono text-sm text-foreground w-full relative">
      {logoUrl && (
        <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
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
          <Separator className="my-2 bg-foreground h-px font-bold" />
          <h3 className="font-bold text-lg">BILL</h3>
          <div className="text-xs grid grid-cols-2 text-left">
              <span>Order #: {finalOrderId}</span>
              <span className="text-right">Date: {billDate}</span>
              <span>Cashier: {cashierName || 'Admin'}</span>
              {paymentMethod && <span className="text-right">Paid Via: {paymentMethod}</span>}
          </div>
        </div>
        <Separator className="my-2 bg-foreground h-px font-bold" />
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
        <Separator className="my-2 bg-foreground h-px font-bold" />
        <div className="space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>PKR {subtotal.toFixed(2)}</span>
          </div>
          {discount > 0 && (
              <div className="flex justify-between">
                  <span>Discount ({discountPercentage.toFixed(1)}%)</span>
                  <span>-PKR {discount.toFixed(2)}</span>
              </div>
          )}
          <Separator className="my-1 bg-foreground h-px font-bold" />
          <div className="flex justify-between font-bold text-base">
            <span>Total</span>
            <span>PKR {total.toFixed(2)}</span>
          </div>
        </div>
        {policyItems && policyItems.length > 0 && (
          <>
              <Separator className="my-2 bg-foreground h-px font-bold" />
              <div className="text-left p-2 border-t border-b border-foreground/50">
                  <p className="font-bold mb-1 text-xs text-center">Policies</p>
                   <div className="text-foreground/80 text-[11px] space-y-0 text-left">
                      {policyItems.map((policy, index) => (
                          <div key={index}>
                              <span>{policy}</span>
                          </div>
                      ))}
                  </div>
              </div>
          </>
        )}
        {showBarcode && (
          <div className='flex justify-center mt-4'>
              <Barcode value={finalOrderId} height={50} displayValue={false} />
          </div>
        )}
        <p className="text-center text-xs mt-4">{footerMessage}</p>
        <Separator className="my-2 bg-foreground h-px font-bold" />
        <p className="text-center text-[10px] mt-2 text-muted-foreground">Developed by Saadkhan +923165794442</p>
      </div>
    </div>
  );
}
