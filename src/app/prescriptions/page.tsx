
'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { PlusCircle, Trash2, Scissors, ShoppingCart, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { BlurredDialog, BlurredDialogContent, BlurredDialogDescription, BlurredDialogFooter, BlurredDialogHeader, BlurredDialogTitle, BlurredDialogTrigger } from '@/components/ui/blurred-dialog';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { PaymentDialog, type BillData } from '@/components/payment-dialog';
import type { OrderItem } from '@/app/page';
import type { Product } from '@/lib/products';
import { useAppSettings } from '@/context/app-settings-context';
import { SurgicalSetPrintView } from '@/components/surgical-set-print-view';
import { BillView } from '@/components/bill-view';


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

const initialSets: SurgicalSet[] = [
  {
    id: 'gynae_set',
    name: 'Gynecology Set',
    items: [
      { id: 'si_001', name: 'Vaginal Speculum', price: 1500, stock: 10 },
      { id: 'si_002', name: 'Uterine Sound', price: 800, stock: 10 },
      { id: 'si_003', name: 'Sponge Forceps', price: 1200, stock: 10 },
      { id: 'si_004', name: 'Tenaculum Forceps', price: 1300, stock: 10 },
    ],
  },
  {
    id: 'general_set',
    name: 'General Surgery Set',
    items: [
      { id: 'si_005', name: 'Scalpel Handle #3', price: 500, stock: 10 },
      { id: 'si_006', name: 'Mayo Scissors', price: 900, stock: 10 },
      { id: 'si_007', name: 'Adson Forceps', price: 750, stock: 10 },
      { id: 'si_008', name: 'Hemostat Forceps', price: 850, stock: 10 },
    ],
  },
];

export default function SurgicalSetsPage() {
  const [sets, setSets] = useState<SurgicalSet[]>(initialSets);
  const [newSetName, setNewSetName] = useState('');
  const [newItemDetails, setNewItemDetails] = useState<Record<string, {name: string, price: string}>>({});
  const { toast } = useToast();

  const [order, setOrder] = useState<OrderItem[]>([]);
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const { settings, isLoaded } = useAppSettings();

  const [billToPrint, setBillToPrint] = useState<BillData | null>(null);
  const printBillRef = useRef<HTMLDivElement>(null);
  
  const [setToPrint, setSetToPrint] = useState<SurgicalSet | null>(null);
  const printSetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (billToPrint) {
      const timer = setTimeout(() => {
        window.print();
        setBillToPrint(null); // Clear after printing
      }, 500); // Delay to ensure content is rendered
      return () => clearTimeout(timer);
    }
  }, [billToPrint]);

  useEffect(() => {
    if (setToPrint) {
      const timer = setTimeout(() => {
        window.print();
        setSetToPrint(null);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [setToPrint]);
  
  const handleItemInputChange = (setId: string, field: 'name' | 'price', value: string) => {
    setNewItemDetails(prev => ({ ...prev, [setId]: {...(prev[setId] || {name: '', price: ''}), [field]: value } }));
  };

  const handleAddItem = (setId: string) => {
    const details = newItemDetails[setId];
    if (!details || !details.name || !details.price) return;
    const price = parseFloat(details.price);
    if (isNaN(price)) return;

    setSets(sets.map(set => {
      if (set.id === setId) {
        const newItem: SurgicalItem = { id: `si_${Date.now()}`, name: details.name, price: price, stock: 10 };
        return { ...set, items: [...set.items, newItem] };
      }
      return set;
    }));

    setNewItemDetails(prev => ({...prev, [setId]: {name: '', price: ''}}))
  };

  const handleRemoveItem = (setId: string, itemId: string) => {
    setSets(sets.map(set => {
      if (set.id === setId) {
        return { ...set, items: set.items.filter(item => item.id !== itemId) };
      }
      return set;
    }));
  };

  const handleAddSet = () => {
    if(!newSetName.trim()) {
        toast({variant: "destructive", title: "Set Name Required", description: "Please enter a name for the new set."});
        return;
    }
    const newSet: SurgicalSet = { id: `set_${Date.now()}`, name: newSetName, items: [] };
    setSets(prev => [...prev, newSet]);
    setNewSetName('');
  }

  const handleDeleteSet = (setId: string) => {
    setSets(prev => prev.filter(set => set.id !== setId));
    toast({ title: "Set Deleted", description: "The surgical set has been removed." });
  }
  
  const handlePrintSet = (set: SurgicalSet) => {
      setSetToPrint(set);
  }

  const calculateTotal = (items: SurgicalItem[]) => {
    return items.reduce((total, item) => total + item.price, 0);
  }

  // POS Functions
  const subtotal = useMemo(() => order.reduce((acc, item) => acc + item.price * item.quantity, 0), [order]);
  const discountAmount = useMemo(() => (subtotal * discountPercentage) / 100, [subtotal, discountPercentage]);
  const total = useMemo(() => subtotal - discountAmount, [subtotal, discountAmount]);

  const addToOrder = (set: SurgicalSet) => {
    setOrder(prevOrder => {
      const newOrder = [...prevOrder];
      set.items.forEach(item => {
        const existingItemIndex = newOrder.findIndex(orderItem => orderItem.id === item.id);
        const product: Product = {
            ...item,
            category: 'Surgical',
            costPrice: item.price * 0.8, // Assuming 20% margin
            image: 'https://placehold.co/300x300.png',
            hint: 'surgical tool',
            batchNumber: 'N/A',
            expiryDate: '',
            manufacturer: 'Surgical Co.'
        };
        if (existingItemIndex > -1) {
          newOrder[existingItemIndex].quantity += 1;
        } else {
          newOrder.push({ ...product, quantity: 1 });
        }
      });
      return newOrder;
    });
    toast({title: `${set.name} Added`, description: "All items from the set have been added to the current order."})
  }
  
  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setOrder(prevOrder => prevOrder.filter(item => item.id !== productId));
    } else {
      setOrder(prevOrder =>
        prevOrder.map(item => (item.id === productId ? { ...item, quantity } : item))
      );
    }
  };

  const clearOrder = () => {
    setOrder([]);
    setDiscountPercentage(settings.defaultDiscountPercentage || 0);
  };
  
  const handlePaymentSuccess = () => {
    toast({
      title: 'Payment Successful',
      description: 'The surgical set order has been completed.',
    });
    clearOrder();
  };


  return (
    <>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 md:p-8 pt-6 h-[calc(100vh-3.5rem)]">
      <div className="lg:col-span-2 flex flex-col">
          <header className="mb-4 flex justify-between items-center">
            <h2 className="text-3xl font-bold tracking-tight">Surgical Sets</h2>
             <BlurredDialog>
                <BlurredDialogTrigger asChild>
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add New Set
                    </Button>
                </BlurredDialogTrigger>
                <BlurredDialogContent>
                    <BlurredDialogHeader>
                        <BlurredDialogTitle>Create New Surgical Set</BlurredDialogTitle>
                        <BlurredDialogDescription>Enter the name for the new set. You can add items after creating it.</BlurredDialogDescription>
                    </BlurredDialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="new-set-name" className="text-right">Set Name</Label>
                            <Input id="new-set-name" value={newSetName} onChange={e => setNewSetName(e.target.value)} className="col-span-3" placeholder="e.g., Orthopedic Set" />
                        </div>
                    </div>
                    <BlurredDialogFooter>
                        <Button type="submit" onClick={handleAddSet}>Create Set</Button>
                    </BlurredDialogFooter>
                </BlurredDialogContent>
            </BlurredDialog>
          </header>
          <ScrollArea className="flex-1">
          <Accordion type="single" collapsible className="w-full">
            {sets.map(set => (
              <AccordionItem value={set.id} key={set.id}>
                <AccordionTrigger className="text-lg font-medium">
                    <div className="flex items-center gap-2">
                        <Scissors className="h-5 w-5" />
                        <span>{set.name}</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 border rounded-lg bg-muted/50">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item Name</TableHead>
                          <TableHead className="text-right">Price (PKR)</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {set.items.map(item => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell className="text-right">{item.price.toFixed(2)}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(set.id, item.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <div className="mt-4 pt-4 border-t">
                       <div className="flex justify-between items-center font-bold text-md">
                           <span>Total Set Price:</span>
                           <span>PKR {calculateTotal(set.items).toFixed(2)}</span>
                       </div>
                    </div>
                     <div className="mt-6 space-y-4">
                        <h4 className="font-semibold">Add New Item to Set</h4>
                        <div className="flex items-center gap-4">
                            <Input placeholder="Item Name" value={newItemDetails[set.id]?.name || ''} onChange={(e) => handleItemInputChange(set.id, 'name', e.target.value)} />
                            <Input type="number" placeholder="Price" value={newItemDetails[set.id]?.price || ''} onChange={(e) => handleItemInputChange(set.id, 'price', e.target.value)} className="w-32" />
                            <Button onClick={() => handleAddItem(set.id)}><PlusCircle className="mr-2 h-4 w-4" /> Add</Button>
                        </div>
                    </div>
                    <Separator className="my-6" />
                    <div className="flex justify-between items-center">
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                               <Button variant="destructive" size="sm"><Trash2 className="mr-2 h-4 w-4" /> Delete Set</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>This will permanently delete the {set.name} and all its items.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteSet(set.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => handlePrintSet(set)}>
                                <Printer className="mr-2 h-4 w-4"/> Print
                            </Button>
                            <Button onClick={() => addToOrder(set)}><ShoppingCart className="mr-2 h-4 w-4" /> Add to Order</Button>
                        </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          </ScrollArea>
      </div>

       <Card className="lg:col-span-1 rounded-xl shadow-lg flex flex-col bg-transparent">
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
                    <ShoppingCart className="mx-auto h-12 w-12" />
                    <p className="mt-2">Click 'Add to Order' on a set to start.</p>
                  </div>
                </div>
              ) : (
                <ul className="space-y-4">
                  {order.map((item) => (
                    <li key={item.id} className="flex items-center space-x-4">
                      <Image src={item.image} alt={item.name} width={48} height={48} className="rounded-md" data-ai-hint={item.hint} />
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
                  ))}
                </ul>
              )}
            </ScrollArea>
          </CardContent>
          {order.length > 0 && (
            <CardFooter className="flex-col !p-6 mt-auto bg-transparent">
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between"><p>Subtotal</p><p>PKR {subtotal.toFixed(2)}</p></div>
                 <div className="flex justify-between items-center">
                  <Label htmlFor="discount">Discount (%)</Label>
                  <Input id="discount" type="number" value={discountPercentage} onChange={(e) => setDiscountPercentage(parseFloat(e.target.value) || 0)} className="w-24 h-8" placeholder="0" />
                </div>
                <div className="flex justify-between"><p>Discount Amount</p><p>-PKR {discountAmount.toFixed(2)}</p></div>
                <Separator />
                <div className="flex justify-between font-bold text-lg"><p>Total</p><p>PKR {total.toFixed(2)}</p></div>
              </div>
              <Button className="w-full mt-4 text-lg py-6" onClick={() => setPaymentDialogOpen(true)} disabled={order.length === 0 || total < 0}>
                Charge PKR {total.toFixed(2)}
              </Button>
            </CardFooter>
          )}
        </Card>
    </div>

    <div className="print-only-content">
        <div ref={printBillRef}>
          {billToPrint && <BillView {...billToPrint} />}
        </div>
        <div ref={printSetRef}>
            {setToPrint && <SurgicalSetPrintView set={setToPrint} billSettings={settings.general} />}
        </div>
    </div>

     <PaymentDialog
        isOpen={isPaymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        total={total}
        discount={discountAmount}
        order={order}
        onPaymentSuccess={handlePaymentSuccess}
        onPrintRequest={setBillToPrint}
      />
    </>
  );
}
