
'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppSettings } from '@/context/app-settings-context';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/products';
import { Label } from './ui/label';

interface MapImportDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  fileData: { headers: string[], data: any[] };
}

const APP_FIELDS: (keyof Product)[] = ['name', 'category', 'manufacturer', 'price', 'costPrice', 'stock', 'batchNumber', 'expiryDate'];

const FIELD_LABELS: Record<keyof Product, string> = {
  id: 'ID',
  name: 'Product Name',
  category: 'Category',
  price: 'Sale Price',
  costPrice: 'Cost Price',
  image: 'Image URL',
  hint: 'Image Hint',
  stock: 'Stock Quantity',
  batchNumber: 'Batch Number',
  expiryDate: 'Expiry Date',
  manufacturer: 'Manufacturer',
};

export function MapImportDialog({ isOpen, onOpenChange, fileData }: MapImportDialogProps) {
  const { settings, updateInventory } = useAppSettings();
  const { toast } = useToast();
  const [mapping, setMapping] = useState<Record<keyof Product, string | undefined>>(() => {
    const initialMapping: Record<string, string> = {};
    APP_FIELDS.forEach(field => {
      // Auto-map if header name matches (case-insensitive)
      const foundHeader = fileData.headers.find(h => h.toLowerCase().replace(/ /g, '') === FIELD_LABELS[field].toLowerCase().replace(/ /g, ''));
      if (foundHeader) {
        initialMapping[field] = foundHeader;
      }
    });
    return initialMapping;
  });

  const handleMappingChange = (appField: keyof Product, fileHeader: string) => {
    setMapping(prev => ({ ...prev, [appField]: fileHeader }));
  };

  const handleImport = () => {
    if (!mapping.name || !mapping.price || !mapping.stock) {
      toast({
        variant: 'destructive',
        title: 'Mapping Incomplete',
        description: 'Please map at least Product Name, Sale Price, and Stock Quantity.',
      });
      return;
    }

    const newInventory = [...settings.inventory];
    let addedCount = 0;
    let updatedCount = 0;

    fileData.data.forEach(row => {
      const name = row[mapping.name!];
      if (!name) return; // Skip rows without a name

      const existingProductIndex = newInventory.findIndex(p => p.name.toLowerCase() === name.toLowerCase());

      if (existingProductIndex !== -1) {
        // Update existing product
        const product = newInventory[existingProductIndex];
        APP_FIELDS.forEach(field => {
          if (mapping[field] && row[mapping[field]!] !== undefined) {
            (product as any)[field] = row[mapping[field]!];
          }
        });
        product.price = parseFloat(String(product.price)) || 0;
        product.costPrice = parseFloat(String(product.costPrice)) || 0;
        product.stock = parseInt(String(product.stock), 10) || 0;
        updatedCount++;
      } else {
        // Add new product
        const newProduct: Product = {
          id: `prod_${uuidv4()}`,
          name: name,
          category: String(row[mapping.category!] || 'Uncategorized'),
          manufacturer: String(row[mapping.manufacturer!] || 'N/A'),
          price: parseFloat(String(row[mapping.price!])) || 0,
          costPrice: parseFloat(String(row[mapping.costPrice!])) || 0,
          stock: parseInt(String(row[mapping.stock!]), 10) || 0,
          batchNumber: String(row[mapping.batchNumber!] || ''),
          expiryDate: String(row[mapping.expiryDate!] || ''),
          image: 'https://placehold.co/300x300.png',
          hint: String(row[mapping.category!] || 'product').toLowerCase(),
        };
        newInventory.push(newProduct);
        addedCount++;
      }
    });

    updateInventory(newInventory);
    toast({
      title: 'Import Successful',
      description: `${addedCount} products added, ${updatedCount} products updated.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Map Spreadsheet Columns</DialogTitle>
          <DialogDescription>
            Match the columns from your file to the application fields. Required fields are marked with an asterisk.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          {APP_FIELDS.map(field => (
            <div key={field} className="grid grid-cols-2 items-center gap-4">
              <Label htmlFor={field}>
                {FIELD_LABELS[field]}
                {['name', 'price', 'stock'].includes(field) && <span className="text-destructive">*</span>}
              </Label>
              <Select
                value={mapping[field]}
                onValueChange={(value) => handleMappingChange(field, value)}
              >
                <SelectTrigger id={field}>
                  <SelectValue placeholder="Select a column..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="--skip--">-- Don't Import --</SelectItem>
                  {fileData.headers.map(header => (
                    <SelectItem key={header} value={header}>{header}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleImport}>Import Data</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
