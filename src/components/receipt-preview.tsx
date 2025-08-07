import type { OrderItem } from '@/app/page';
import { Separator } from './ui/separator';

interface ReceiptPreviewProps {
  order: OrderItem[];
  total: number;
  storeName?: string;
  footerMessage?: string;
}

export function ReceiptPreview({
  order,
  total,
  storeName = 'Fair Price Pharmacy',
  footerMessage = 'Thank you for your visit!',
}: ReceiptPreviewProps) {
  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = total - subtotal;

  const receiptDate = new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' });

  return (
    <div className="bg-background p-4 rounded-lg font-mono text-sm text-foreground w-full">
      <div className="text-center mb-4">
        <h3 className="font-bold text-lg">{storeName}</h3>
        <p className="text-xs">{receiptDate} (PKT)</p>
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
        <div className="flex justify-between">
          <span>Tax</span>
          <span>PKR {tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-base">
          <span>Total</span>
          <span>PKR {total.toFixed(2)}</span>
        </div>
      </div>
      <Separator className="my-2" />
      <p className="text-center text-xs mt-4">{footerMessage}</p>
    </div>
  );
}
