
'use client';

import { useState } from 'react';
import { PlusCircle, Trash2, Scissors } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type SurgicalItem = {
  id: number;
  name: string;
  price: number;
};

type SurgicalSet = {
  id: string;
  name: string;
  items: SurgicalItem[];
};

const initialSets: SurgicalSet[] = [
  {
    id: 'gynae',
    name: 'Gynecology Set',
    items: [
      { id: 1, name: 'Vaginal Speculum', price: 1500 },
      { id: 2, name: 'Uterine Sound', price: 800 },
      { id: 3, name: 'Sponge Forceps', price: 1200 },
      { id: 4, name: 'Tenaculum Forceps', price: 1300 },
    ],
  },
  {
    id: 'general',
    name: 'General Surgery Set',
    items: [
      { id: 1, name: 'Scalpel Handle #3', price: 500 },
      { id: 2, name: 'Mayo Scissors', price: 900 },
      { id: 3, name: 'Adson Forceps', price: 750 },
      { id: 4, name: 'Hemostat Forceps', price: 850 },
    ],
  },
];

export default function SurgicalSetsPage() {
  const [sets, setSets] = useState<SurgicalSet[]>(initialSets);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');

  const handleAddItem = (setId: string) => {
    if (!newItemName || !newItemPrice) return;
    const price = parseFloat(newItemPrice);
    if (isNaN(price)) return;

    setSets(sets.map(set => {
      if (set.id === setId) {
        const newItem: SurgicalItem = {
          id: Date.now(),
          name: newItemName,
          price: price,
        };
        return { ...set, items: [...set.items, newItem] };
      }
      return set;
    }));

    setNewItemName('');
    setNewItemPrice('');
  };

  const handleRemoveItem = (setId: string, itemId: number) => {
    setSets(sets.map(set => {
      if (set.id === setId) {
        return { ...set, items: set.items.filter(item => item.id !== itemId) };
      }
      return set;
    }));
  };
  
  const calculateTotal = (items: SurgicalItem[]) => {
    return items.reduce((total, item) => total + item.price, 0);
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Surgical Sets</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Set Management</CardTitle>
          <CardDescription>View and customize surgical sets for different procedures.</CardDescription>
        </CardHeader>
        <CardContent>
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
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemoveItem(set.id, item.id)}
                              >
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
                            <Input 
                                placeholder="Item Name" 
                                value={newItemName}
                                onChange={(e) => setNewItemName(e.target.value)}
                            />
                            <Input 
                                type="number" 
                                placeholder="Price" 
                                value={newItemPrice}
                                onChange={(e) => setNewItemPrice(e.target.value)}
                                className="w-32"
                            />
                            <Button onClick={() => handleAddItem(set.id)}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add
                            </Button>
                        </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
