
'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { PlusCircle, Trash2, Search } from 'lucide-react';
import { Product } from '@/lib/products';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { PaymentDialog } from '@/components/payment-dialog';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppSettings } from '@/context/app-settings-context';
import { AddProductDialog } from '@/components/add-product-dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export type OrderItem = Product & {
  quantity: number;
};

export default function POSPage() {
  const [order, setOrder] = useState<OrderItem[]>([]);
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [isAddProductDialogOpen, setAddProductDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const { settings, isLoaded } = useAppSettings();

  useEffect(() => {
    if (isLoaded) {
      setDiscountPercentage(settings.defaultDiscountPercentage || 0);
    }
  }, [isLoaded, settings.defaultDiscountPercentage]);

  const categories = useMemo(() => {
    const categoryMap: Record<string, Product[]> = {};
    const filtered = settings.inventory.filter(product =>
        (product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         product.category.toLowerCase().includes(searchTerm.toLowerCase())) &&
        product.stock > 0
    );

    filtered.forEach(product => {
      if (!categoryMap[product.category]) {
        categoryMap[product.category] = [];
      }
      categoryMap[product.category].push(product);
    });
    
    // Sort categories alphabetically, except for a specific one if needed
    return Object.keys(categoryMap).sort().map(category => ({
      name: category,
      products: categoryMap[category]
    }));

  }, [searchTerm, settings.inventory]);


  const addToOrder = (product: Product) => {
    if (product.stock === 0) {
      toast({
        variant: 'destructive',
        title: 'Out of Stock',
        description: `${product.name} is currently out of stock.`,
      });
      return;
    }

    setOrder((prevOrder) => {
      const existingItem = prevOrder.find((item) => item.id === product.id);
      if (existingItem) {
        if (existingItem.quantity < product.stock) {
           return prevOrder.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        } else {
          toast({
            variant: 'destructive',
            title: 'Out of Stock',
            description: `No more units of ${product.name} available.`,
          });
          return prevOrder;
        }
      }
       if (product.stock > 0) {
        return [...prevOrder, { ...product, quantity: 1 }];
      } else {
        toast({
          variant: 'destructive',
          title: 'Out of Stock',
          description: `${product.name} is currently out of stock.`,
        });
        return prevOrder;
      }
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const productInOrder = order.find((item) => item.id === productId);
    if (!productInOrder) return;

    if (quantity > productInOrder.stock) {
       toast({
        variant: 'destructive',
        title: 'Stock Limit Exceeded',
        description: `Only ${productInOrder.stock} units of ${productInOrder.name} are available.`,
      });
      return;
    }

    if (quantity <= 0) {
      setOrder((prevOrder) => prevOrder.filter((item) => item.id !== productId));
    } else {
      setOrder((prevOrder) =>
        prevOrder.map((item) => (item.id === productId ? { ...item, quantity } : item))
      );
    }
  };

  const clearOrder = () => {
    setOrder([]);
    setDiscountPercentage(settings.defaultDiscountPercentage || 0);
  };

  const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountAmount = (subtotal * discountPercentage) / 100;
  const total = subtotal - discountAmount;

  const handlePaymentSuccess = () => {
    toast({
      title: 'Payment Successful',
      description: 'The order has been completed.',
    });
    clearOrder();
  };
  
  const getProductImage = (product: Product) => {
    const hasRealImage = product.image && !product.image.includes('placehold.co');
    if (hasRealImage) {
      return { src: product.image, isFallback: false };
    }
    if (settings.general.logoUrl) {
      return { src: settings.general.logoUrl, isFallback: true };
    }
    return { src: product.image, isFallback: true }; // fallback to placeholder
  };


  if (!isLoaded) {
    return <div>Loading...</div>
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 h-[calc(100vh-3.5rem)]">
        <div className="lg:col-span-2 p-4 flex flex-col bg-transparent">
          <header className="mb-4 bg-transparent flex justify-between items-center gap-4">
            <h1 className="text-3xl font-bold tracking-tight">Products</h1>
            <div className="flex-1 flex justify-end items-center gap-2">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search products..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                 <Button variant="outline" onClick={() => setAddProductDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </div>
          </header>
          
          <ScrollArea className="flex-1 pr-4">
            <Accordion type="multiple" className="w-full" defaultValue={categories.map(c => c.name)}>
              {categories.map(category => (
                <AccordionItem value={category.name} key={category.name}>
                  <AccordionTrigger className="text-lg font-medium hover:no-underline -mx-4 px-4 py-2 bg-muted/50 rounded-md">
                    {category.name}
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                    <ScrollArea orientation="horizontal" className="pb-4">
                       <div className="flex space-x-4">
                        {category.products.map(product => {
                           const imageInfo = getProductImage(product);
                           return (
                             <Card
                               key={product.id}
                               className={`overflow-hidden transition-all w-40 flex-shrink-0 ${product.stock > 0 ? 'cursor-pointer hover:shadow-lg hover:-translate-y-1' : 'opacity-50'}`}
                               onClick={() => addToOrder(product)}
                             >
                               <CardContent className="p-0 relative">
                                 <Image
                                   src={imageInfo.src}
                                   alt={product.name}
                                   width={160}
                                   height={160}
                                   className={`aspect-square object-cover ${imageInfo.isFallback ? 'opacity-20' : ''}`}
                                   data-ai-hint={product.hint}
                                 />
                                 {product.stock === 0 && (
                                   <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                     <p className="text-white font-bold bg-destructive px-2 py-1 rounded">Out of Stock</p>
                                   </div>
                                 )}
                               </CardContent>
                               <CardFooter className="p-2 flex-col items-start bg-transparent">
                                 <p className="font-semibold text-sm truncate w-full">{product.name}</p>
                                 <p className="text-xs text-muted-foreground">PKR {product.price.toFixed(2)}</p>
                               </CardFooter>
                             </Card>
                           )
                        })}
                       </div>
                    </ScrollArea>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
             {categories.length === 0 && (
                  <div className="text-center text-muted-foreground py-16">
                      <p>No products found matching your search.</p>
                  </div>
              )}
          </ScrollArea>
        </div>

        <Card className="lg:col-span-1 m-4 rounded-xl shadow-lg flex flex-col bg-transparent">
          <CardHeader className="bg-transparent">
            <CardTitle className="flex justify-between items-center">
              <span>Current Order</span>
              {order.length > 0 && (
                <Button variant="ghost" size="icon" onClick={clearOrder} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-5 w-5" />
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            <ScrollArea className="flex-1 px-6">
              {order.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <PlusCircle className="mx-auto h-12 w-12" />
                    <p className="mt-2">Click on a product to start an order.</p>
                  </div>
                </div>
              ) : (
                <ul className="space-y-4">
                  {order.map((item) => {
                    const imageInfo = getProductImage(item);
                    return (
                    <li key={item.id} className="flex items-center space-x-4">
                      <Image
                        src={imageInfo.src}
                        alt={item.name}
                        width={48}
                        height={48}
                        className={`rounded-md object-cover ${imageInfo.isFallback ? 'opacity-50' : ''}`}
                        data-ai-hint={item.hint}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">PKR {item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id, item.quantity - 1)}> - </Button>
                        <span>{item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id, item.quantity + 1)}> + </Button>
                      </div>
                      <p className="font-medium w-16 text-right">PKR {(item.price * item.quantity).toFixed(2)}</p>
                    </li>
                  )})}
                </ul>
              )}
            </ScrollArea>
          </CardContent>
          {order.length > 0 && (
            <CardFooter className="flex-col !p-6 mt-auto bg-transparent">
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between">
                  <p>Subtotal</p>
                  <p>PKR {subtotal.toFixed(2)}</p>
                </div>
                 <div className="flex justify-between items-center">
                  <Label htmlFor="discount">Discount (%)</Label>
                  <Input 
                    id="discount"
                    type="number"
                    value={discountPercentage}
                    onChange={(e) => setDiscountPercentage(parseFloat(e.target.value) || 0)}
                    className="w-24 h-8"
                    placeholder="0"
                  />
                </div>
                <div className="flex justify-between">
                  <p>Discount Amount</p>
                  <p>-PKR {discountAmount.toFixed(2)}</p>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <p>Total</p>
                  <p>PKR {total.toFixed(2)}</p>
                </div>
              </div>
              <Button
                className="w-full mt-4 text-lg py-6"
                onClick={() => setPaymentDialogOpen(true)}
                disabled={order.length === 0 || total < 0}
              >
                Charge PKR {total.toFixed(2)}
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
      
      <AddProductDialog isOpen={isAddProductDialogOpen} onOpenChange={setAddProductDialogOpen} />

      <PaymentDialog
        isOpen={isPaymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        total={total}
        discount={discountAmount}
        order={order}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
}
