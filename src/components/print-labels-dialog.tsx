
'use client';

import { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { BlurredDialog, BlurredDialogContent, BlurredDialogFooter, BlurredDialogHeader, BlurredDialogTitle, BlurredDialogDescription } from '@/components/ui/blurred-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Product } from '@/lib/products';
import { PrintTrigger } from './print-trigger';
import { Printer } from 'lucide-react';

const Barcode = dynamic(() => import('react-barcode'), { ssr: false });

interface PrintLabelsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  products: Product[];
}

const ProductLabel = ({ product }: { product: Product }) => (
  <div className="p-2 border border-dashed border-black text-black break-inside-avoid text-center w-[2.25in] font-mono">
    <p className="font-bold text-sm truncate">{product.name}</p>
    <p className="text-xs font-semibold">PKR {product.price.toFixed(2)}</p>
    {product.id && <Barcode value={product.id} height={40} width={1.5} fontSize={12} margin={2} />}
  </div>
);

export function PrintLabelsDialog({ isOpen, onOpenChange, products }: PrintLabelsDialogProps) {
  const [selectedProducts, setSelectedProducts] = useState<Record<string, boolean>>({});
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (products.length > 0) {
        const initialSelected: Record<string, boolean> = {};
        products.forEach(p => initialSelected[p.id] = true);
        setSelectedProducts(initialSelected);
    } else {
        setSelectedProducts({});
    }
  }, [products]);

  const handleSelectAll = (checked: boolean) => {
    const newSelected: Record<string, boolean> = {};
    if (checked) {
      products.forEach(p => newSelected[p.id] = true);
    }
    setSelectedProducts(newSelected);
  }

  const productsToPrint = products.filter(p => selectedProducts[p.id]);

  return (
    <BlurredDialog open={isOpen} onOpenChange={onOpenChange}>
      <BlurredDialogContent className="max-w-4xl">
        <BlurredDialogHeader>
          <BlurredDialogTitle>Print Product Labels</BlurredDialogTitle>
          <BlurredDialogDescription>
            Select the products you want to print labels for. The labels will be formatted for printing.
          </BlurredDialogDescription>
        </BlurredDialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[60vh]">
            <div className="flex flex-col gap-4">
                <div className="flex items-center space-x-2 border-b pb-2">
                    <Checkbox
                        id="select-all-print"
                        onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                        checked={products.length > 0 && productsToPrint.length === products.length}
                        indeterminate={productsToPrint.length > 0 && productsToPrint.length < products.length}
                    />
                    <Label htmlFor="select-all-print" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Select All ({productsToPrint.length}/{products.length})
                    </Label>
                </div>
                <ScrollArea className="h-96">
                    <div className="space-y-2">
                    {products.map(product => (
                        <div key={product.id} className="flex items-center space-x-2">
                        <Checkbox
                            id={`print-${product.id}`}
                            checked={selectedProducts[product.id] || false}
                            onCheckedChange={(checked) => setSelectedProducts(prev => ({...prev, [product.id]: !!checked}))}
                        />
                        <Label htmlFor={`print-${product.id}`} className="flex-1">
                            {product.name}
                        </Label>
                        </div>
                    ))}
                    </div>
                </ScrollArea>
            </div>
          
            <div className="flex flex-col gap-4">
                 <h3 className="font-semibold text-center">Print Preview</h3>
                <div className="p-4 bg-white rounded-md border max-h-full overflow-auto">
                    <div className="grid grid-cols-2 gap-2">
                        {productsToPrint.length > 0 ? (
                             productsToPrint.map(product => <ProductLabel key={product.id} product={product} />)
                        ) : (
                            <p className="col-span-2 text-center text-muted-foreground">Select products to see a preview.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>

        <BlurredDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <PrintTrigger
            trigger={
                <Button disabled={productsToPrint.length === 0}>
                    <Printer className="mr-2 h-4 w-4"/>
                    Print {productsToPrint.length} Label(s)
                </Button>
            }
            content={() => printRef.current}
          />
        </BlurredDialogFooter>
        <div className="print-only-content">
            <div ref={printRef} className="grid grid-cols-3 gap-2">
                {productsToPrint.map(product => <ProductLabel key={`print-${product.id}`} product={product} />)}
            </div>
        </div>
      </BlurredDialogContent>
    </BlurredDialog>
  );
}
