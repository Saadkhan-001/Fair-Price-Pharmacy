
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { BlurredDialog, BlurredDialogContent, BlurredDialogHeader, BlurredDialogTitle, BlurredDialogFooter, BlurredDialogDescription } from '@/components/ui/blurred-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import type { Product } from '@/lib/products';
import { useEffect } from 'react';
import Image from 'next/image';

const productSchema = z.object({
  name: z.string().min(2, 'Product name is required.'),
  category: z.string().min(2, 'Category is required.'),
  manufacturer: z.string().min(2, 'Manufacturer is required.'),
  price: z.coerce.number().min(0, 'Price must be a positive number.'),
  costPrice: z.coerce.number().min(0, 'Cost price must be a positive number.'),
  stock: z.coerce.number().int().min(0, 'Stock must be a non-negative integer.'),
  batchNumber: z.string().optional(),
  expiryDate: z.string().optional(), // Should be a valid date string
  image: z.string().optional(),
});

interface EditProductDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
}

export function EditProductDialog({ isOpen, onOpenChange, product }: EditProductDialogProps) {
  const { toast } = useToast();
  const { settings, updateInventory } = useAppSettings();

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: product,
  });
  
  const watchedImage = form.watch('image');

  useEffect(() => {
    form.reset(product);
  }, [product, form]);

  const onSubmit = (values: z.infer<typeof productSchema>) => {
    const updatedInventory = settings.inventory.map(p => 
      p.id === product.id ? { ...p, ...values } : p
    );
    updateInventory(updatedInventory);
    toast({
      title: 'Product Updated',
      description: `${values.name} has been successfully updated.`,
    });
    onOpenChange(false);
  };
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              form.setValue('image', reader.result as string, { shouldDirty: true });
          };
          reader.readAsDataURL(file);
      }
    };

  return (
    <BlurredDialog open={isOpen} onOpenChange={onOpenChange}>
      <BlurredDialogContent className="sm:max-w-[480px]">
        <BlurredDialogHeader>
          <BlurredDialogTitle>Edit Product</BlurredDialogTitle>
          <BlurredDialogDescription>
            Update the details for {product.name}. Click save when you're done.
          </BlurredDialogDescription>
        </BlurredDialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                control={form.control}
                name="manufacturer"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Manufacturer</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Sale Price (PKR)</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="costPrice"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Cost Price (PKR)</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="stock"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Stock Quantity</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="batchNumber"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Batch Number</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
             <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Expiry Date</FormLabel>
                    <FormControl><Input type="date" {...field} 
                        value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''} 
                    /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Image</FormLabel>
                  <div className="flex items-center gap-4">
                      {watchedImage && !watchedImage.startsWith('data:') ? (
                        <Image src={watchedImage} alt="Product preview" width={64} height={64} className="rounded-md object-cover" />
                      ) : watchedImage ? (
                         <Image src={watchedImage} alt="Product preview" width={64} height={64} className="rounded-md object-cover" />
                      ) : (
                        <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center text-muted-foreground">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-image"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                        </div>
                      )}
                      <div className="flex-1 space-y-2">
                        <FormControl>
                            <Input placeholder="Or paste image URL" {...field} />
                        </FormControl>
                         <Button asChild variant="outline" size="sm" className="w-full">
                          <label htmlFor="image-upload-edit">Choose File</label>
                        </Button>
                        <Input id="image-upload-edit" type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
                      </div>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <BlurredDialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
            </BlurredDialogFooter>
          </form>
        </Form>
      </BlurredDialogContent>
    </BlurredDialog>
  );
}
