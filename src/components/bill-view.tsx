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
  };
  orderId?: string;
}

export function BillView({
  order,
  total,
  discount = 0,
  storeSettings,
  orderId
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
  } = settings;

  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountPercentage = subtotal > 0 ? (discount / subtotal) * 100 : 0;
  const billDate = new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' });
  const finalOrderId = orderId || 'ORD-' + Date.now();
  const policyItems = policies?.split('\n').filter(p => p.trim() !== '');

  return (
    <div className="bg-background p-4 rounded-lg font-mono text-sm text-foreground w-full">
      <div className="text-center mb-4">
        {logoUrl && (
            <div className="flex justify-center mb-2">
                <Image src={logoUrl} alt={`${storeName} Logo`} width={80} height={80} className="object-contain" />
            </div>
        )}
        <h2 className="font-bold text-xl uppercase">{storeName}</h2>
        <p className="text-xs">{address}</p>
        <p className="text-xs">{phone}</p>
        <Separator className="my-2" />
        <h3 className="font-bold text-lg">BILL</h3>
        <p className="text-xs">{billDate} (PKT)</p>
        <p className="text-xs">Order #: {finalOrderId}</p>
      </div>
      <Separator className="my-2" />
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
      <Separator className="my-2" />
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
        <Separator className="my-1" />
        <div className="flex justify-between font-bold text-base">
          <span>Total</span>
          <span>PKR {total.toFixed(2)}</span>
        </div>
      </div>
      {policyItems && policyItems.length > 0 && (
        <>
            <Separator className="my-2" />
            <div className="text-center p-2 border-t border-b">
                <p className="font-bold mb-1 text-xs">Policies</p>
                 <div className="text-left text-muted-foreground text-[10px] space-y-0">
                    {policyItems.map((policy, index) => (
                        <div key={index} className="flex items-start">
                            <span className="mr-2">→</span>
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
      <Separator className="my-2" />
      <p className="text-center text-[10px] mt-2 text-muted-foreground">Developed by Saadkhan +923165794442</p>
    </div>
  );
}
