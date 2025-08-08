
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { PlusCircle, Printer, Download, Upload, Search, Trash2, Pencil, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { differenceInDays, format, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import { PrintLabelsDialog } from '@/components/print-labels-dialog';
import type { Product } from '@/lib/products';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { EditProductDialog } from '@/components/edit-product-dialog';


type FilterType = 'all' | 'lowStock' | 'shortExpiry';

export default function InventoryPage() {
  const { settings, isLoaded, updateInventory } = useAppSettings();
  const [clientLoaded, setClientLoaded] = useState(false);
  const [isPrintDialogOpen, setPrintDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('all');
  const [selectedProducts, setSelectedProducts] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  useEffect(() => {
    setClientLoaded(true);
  }, []);
  
  const numSelected = useMemo(() => Object.values(selectedProducts).filter(Boolean).length, [selectedProducts]);

  useEffect(() => {
    setSelectedProducts({});
  }, [activeFilter, selectedCategory, selectedManufacturer, searchTerm]);


  const { categories, manufacturers } = useMemo(() => {
    const categories = ['all', ...new Set(settings.inventory.map(p => p.category))];
    const manufacturers = ['all', ...new Set(settings.inventory.map(p => p.manufacturer))];
    return { categories, manufacturers };
  }, [settings.inventory]);

  const filteredInventory = useMemo(() => {
    let inventory = settings.inventory;

    if (activeFilter === 'lowStock') {
      inventory = inventory.filter(product => product.stock <= 5);
    } else if (activeFilter === 'shortExpiry') {
      inventory = inventory.filter(product => {
        if (!product.expiryDate) return false;
        const daysUntilExpiry = differenceInDays(parseISO(product.expiryDate), new Date());
        return daysUntilExpiry <= 30 && daysUntilExpiry >= 0;
      });
    }

    if (selectedCategory !== 'all') {
        inventory = inventory.filter(product => product.category === selectedCategory);
    }

    if (selectedManufacturer !== 'all') {
        inventory = inventory.filter(product => product.manufacturer === selectedManufacturer);
    }

    if (searchTerm) {
       inventory = inventory.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return inventory;
  }, [searchTerm, settings.inventory, activeFilter, selectedCategory, selectedManufacturer]);

  const handleSelectAll = (checked: boolean) => {
    const newSelected: Record<string, boolean> = {};
    if (checked) {
      filteredInventory.forEach(p => newSelected[p.id] = true);
    }
    setSelectedProducts(newSelected);
  }

  const handleRowSelect = (productId: string, checked: boolean) => {
    setSelectedProducts(prev => ({...prev, [productId]: checked}));
  }

  const handleEditProduct = (product: Product) => {
    setProductToEdit(product);
    setEditDialogOpen(true);
  };

  const handleDeleteSelected = () => {
    const productsToDelete = Object.keys(selectedProducts).filter(key => selectedProducts[key]);
    const newInventory = settings.inventory.filter(p => !productsToDelete.includes(p.id));
    updateInventory(newInventory);
    setSelectedProducts({});
    toast({
      title: 'Products Deleted',
      description: `${productsToDelete.length} products have been removed from the inventory.`,
    });
  }

  const getStockStatus = (stock: number) => {
    if (stock <= 5) return { variant: 'destructive', text: 'Critically Low' };
    if (stock < 10) return { variant: 'destructive', text: 'Low Stock' };
    if (stock < 50) return { variant: 'secondary', text: 'Restock Soon' };
    return { variant: 'default', text: 'In Stock' };
  };

  const getExpiryStatus = (expiryDate: string) => {
    if (!expiryDate) return { variant: 'outline', text: 'N/A' };
    const daysUntilExpiry = differenceInDays(parseISO(expiryDate), new Date());
    if (daysUntilExpiry < 0) return { variant: 'destructive', text: `Expired` };
    if (daysUntilExpiry <= 30) return { variant: 'destructive', text: `Expires in ${daysUntilExpiry}d` };
    return { variant: 'default', text: format(parseISO(expiryDate), 'MMM yyyy') };
  };

  const handleExport = useCallback(() => {
    const worksheet = XLSX.utils.json_to_sheet(filteredInventory);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
    XLSX.writeFile(workbook, `inventory-${activeFilter}.xlsx`);
     toast({
      title: 'Success',
      description: 'Filtered inventory data has been exported.',
    });
  }, [filteredInventory, activeFilter, toast]);

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json<Product>(worksheet);
          
          if(json.length > 0 && 'name' in json[0] && 'price' in json[0] && 'stock' in json[0]) {
            updateInventory(json);
            toast({
              title: 'Import Successful',
              description: `${json.length} products have been imported/updated.`,
            });
          } else {
             throw new Error('Invalid file format. Make sure columns include name, price, and stock.')
          }
        } catch (error: any) {
           toast({
            variant: 'destructive',
            title: 'Import Failed',
            description: error.message || 'Could not import the file. Please check the format.',
          });
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  if (!isLoaded || !clientLoaded) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
        <p>Loading inventory...</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button asChild variant="outline">
              <label htmlFor="import-file">
                <Upload className="mr-2 h-4 w-4" /> Import
                <input type="file" id="import-file" className="hidden" accept=".xlsx, .xls" onChange={handleImport} />
              </label>
            </Button>
            <Button onClick={() => setPrintDialogOpen(true)}>
              <Printer className="mr-2 h-4 w-4" /> Print Labels
            </Button>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Product
            </Button>
          </div>
        </div>
         <Tabs value={activeFilter} onValueChange={(value) => setActiveFilter(value as FilterType)}>
          <Card>
            <CardHeader>
              <CardTitle>Product Stock Levels</CardTitle>
              <CardDescription>
                Filter and manage your product inventory.
              </CardDescription>
              <div className="pt-2 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                 <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                    <TabsList className="w-full md:w-auto">
                        <TabsTrigger value="all" className="flex-1">All Products</TabsTrigger>
                        <TabsTrigger value="lowStock" className="flex-1">Low Stock</TabsTrigger>
                        <TabsTrigger value="shortExpiry" className="flex-1">Short Expiry</TabsTrigger>
                    </TabsList>
                    <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
                       <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                            <SelectTrigger><SelectValue placeholder="Filter by category..." /></SelectTrigger>
                            <SelectContent>
                                {categories.map(c => <SelectItem key={c} value={c}>{c === 'all' ? 'All Categories' : c}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Select value={selectedManufacturer} onValueChange={setSelectedManufacturer}>
                            <SelectTrigger><SelectValue placeholder="Filter by manufacturer..." /></SelectTrigger>
                            <SelectContent>
                                {manufacturers.map(m => <SelectItem key={m} value={m}>{m === 'all' ? 'All Manufacturers' : m}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                 </div>
                <div className="relative w-full md:w-auto">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by product name..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              {numSelected > 0 && (
                <div className="mt-4 flex items-center gap-4 p-2 rounded-md bg-muted/50">
                   <p className="text-sm font-medium">{numSelected} product(s) selected.</p>
                   <Button variant="outline" size="sm" onClick={() => handleEditProduct(filteredInventory.find(p => p.id === Object.keys(selectedProducts).find(k => selectedProducts[k]))!)} disabled={numSelected !== 1}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                   </Button>
                   <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete Selected
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the selected {numSelected} product(s) from your inventory.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDeleteSelected}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <TabsContent value={activeFilter}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]">
                           <Checkbox
                                onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                                checked={numSelected > 0 && numSelected === filteredInventory.length}
                                indeterminate={numSelected > 0 && numSelected < filteredInventory.length}
                                aria-label="Select all"
                            />
                        </TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Manufacturer</TableHead>
                        <TableHead>Batch #</TableHead>
                        <TableHead className="text-right">Price (PKR)</TableHead>
                        <TableHead className="text-center">Stock</TableHead>
                        <TableHead>Stock Status</TableHead>
                        <TableHead>Expiry</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInventory.map((product) => {
                        const stockStatus = getStockStatus(product.stock);
                        const expiryStatus = getExpiryStatus(product.expiryDate);
                        
                        let rowClass = '';
                        if (product.expiryDate) {
                          const daysUntilExpiry = differenceInDays(parseISO(product.expiryDate), new Date());
                          if (daysUntilExpiry <= 30 && daysUntilExpiry >= 0) {
                            rowClass = 'bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900/50 dark:hover:bg-yellow-900/70';
                          }
                        }
                        
                        if (!rowClass && product.stock <= 5) {
                            rowClass = 'bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/50 dark:hover:bg-blue-900/70';
                        }

                        if (!rowClass && (stockStatus.variant === 'destructive' || expiryStatus.variant === 'destructive')) {
                            rowClass = 'bg-destructive/10 hover:bg-destructive/20';
                        }

                        return (
                          <TableRow key={product.id} className={rowClass} data-state={selectedProducts[product.id] && 'selected'}>
                            <TableCell>
                                <Checkbox
                                    checked={selectedProducts[product.id] || false}
                                    onCheckedChange={(checked) => handleRowSelect(product.id, Boolean(checked))}
                                    aria-label={`Select ${product.name}`}
                                />
                            </TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell>{product.manufacturer}</TableCell>
                            <TableCell>{product.batchNumber}</TableCell>
                            <TableCell className="text-right">{product.price.toFixed(2)}</TableCell>
                            <TableCell className="text-center">{product.stock}</TableCell>
                            <TableCell>
                              <Badge variant={stockStatus.text === 'Critically Low' ? 'destructive' : stockStatus.variant}>
                                {stockStatus.text}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={expiryStatus.variant}>
                                {expiryStatus.text}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => handleEditProduct(product)}>
                                    <Pencil className="h-4 w-4" />
                                    <span className="sr-only">Edit</span>
                                </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
              </TabsContent>
            </CardContent>
          </Card>
        </Tabs>
      </div>
      <PrintLabelsDialog 
        isOpen={isPrintDialogOpen}
        onOpenChange={setPrintDialogOpen}
        products={filteredInventory.filter(p => selectedProducts[p.id])}
      />
      {productToEdit && (
        <EditProductDialog
            isOpen={isEditDialogOpen}
            onOpenChange={setEditDialogOpen}
            product={productToEdit}
        />
      )}
    </>
  );
}
