
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { PlusCircle, Printer, Download, Upload, Search, Trash2, Pencil, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { differenceInDays, format, parseISO, isValid } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import { PrintLabelsDialog } from '@/components/print-labels-dialog';
import type { Product } from '@/lib/products';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { EditProductDialog } from '@/components/edit-product-dialog';
import { AddProductDialog } from '@/components/add-product-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { MapImportDialog } from '@/components/map-import-dialog';

type FilterType = 'all' | 'inStock' | 'outOfStock' | 'lowStock' | 'shortExpiry';

export default function InventoryPage() {
  const { settings, isLoaded, updateInventory } = useAppSettings();
  const [clientLoaded, setClientLoaded] = useState(false);
  const [isPrintDialogOpen, setPrintDialogOpen] = useState(false);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedProducts, setSelectedProducts] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const [importData, setImportData] = useState<{ headers: string[], data: any[] } | null>(null);

  useEffect(() => {
    setClientLoaded(true);
  }, []);
  
  const numSelected = useMemo(() => Object.values(selectedProducts).filter(Boolean).length, [selectedProducts]);

  useEffect(() => {
    setSelectedProducts({});
  }, [activeFilter, searchTerm]);


  const filteredInventory = useMemo(() => {
    let inventory = settings.inventory;

    if (activeFilter === 'inStock') {
      inventory = inventory.filter(product => product.stock > 0);
    } else if (activeFilter === 'outOfStock') {
      inventory = inventory.filter(product => product.stock === 0);
    } else if (activeFilter === 'lowStock') {
      inventory = inventory.filter(product => product.stock > 0 && product.stock <= 5);
    } else if (activeFilter === 'shortExpiry') {
      inventory = inventory.filter(product => {
        if (!product.expiryDate) return false;
        try {
          const parsedDate = parseISO(product.expiryDate);
          if (!isValid(parsedDate)) return false;
          const daysUntilExpiry = differenceInDays(parsedDate, new Date());
          return daysUntilExpiry <= 180 && daysUntilExpiry >= 0;
        } catch (e) {
          return false;
        }
      });
    }

    if (searchTerm) {
       inventory = inventory.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return inventory;
  }, [searchTerm, settings.inventory, activeFilter]);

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
    if (stock === 0) return { variant: 'outline' as const, text: 'Out of Stock' };
    if (stock <= 5) return { variant: 'destructive' as const, text: 'Critically Low' };
    if (stock < 10) return { variant: 'destructive' as const, text: 'Low Stock' };
    if (stock < 50) return { variant: 'secondary' as const, text: 'Restock Soon' };
    return { variant: 'default' as const, text: 'In Stock' };
  };

  const getExpiryStatus = (expiryDate: string | undefined | null) => {
    if (!expiryDate) {
      return { variant: 'outline' as const, text: 'N/A', formattedDate: null };
    }
    try {
      const parsedDate = parseISO(expiryDate);
      if (!isValid(parsedDate)) {
        return { variant: 'outline' as const, text: 'Invalid Date', formattedDate: null };
      }
      const daysUntilExpiry = differenceInDays(parsedDate, new Date());
      const formattedDate = format(parsedDate, 'PPP');
      if (daysUntilExpiry < 0) {
        return { variant: 'destructive' as const, text: `Expired`, formattedDate };
      }
      if (daysUntilExpiry <= 30) {
        return { variant: 'destructive' as const, text: `Expires in ${daysUntilExpiry}d`, formattedDate };
      }
      if (daysUntilExpiry <= 180) {
        return { variant: 'default' as const, className: 'bg-yellow-500 text-white', text: `Expires in ${Math.round(daysUntilExpiry / 30)}mo`, formattedDate };
      }
      return { variant: 'default' as const, text: format(parsedDate, 'MMM yyyy'), formattedDate };
    } catch (e) {
      return { variant: 'outline' as const, text: 'Invalid Date', formattedDate: null };
    }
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

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json<any>(worksheet, { header: 1 });
          
          if (jsonData.length < 2) {
            throw new Error('Spreadsheet must have a header row and at least one data row.');
          }

          const headers = jsonData[0] as string[];
          const rows = jsonData.slice(1).map(rowArray => {
              let rowObject: any = {};
              headers.forEach((header, index) => {
                  rowObject[header] = rowArray[index];
              });
              return rowObject;
          });

          setImportData({ headers, data: rows });
        } catch (error: any) {
           toast({
            variant: 'destructive',
            title: 'Import Failed',
            description: error.message || 'Could not read the file. Please check the format.',
          });
        }
      };
      reader.readAsArrayBuffer(file);
      event.target.value = ''; // Reset file input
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
        <div className="flex items-center justify-between">
           <h2 className="text-3xl font-bold tracking-tight">Inventory Management</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button asChild={true} variant="outline">
              <label htmlFor="import-file">
                <Upload className="mr-2 h-4 w-4" /> Import
                <input type="file" id="import-file" className="hidden" accept=".xlsx, .xls" onChange={handleImportFile} />
              </label>
            </Button>
            <Button onClick={() => setPrintDialogOpen(true)} disabled={numSelected === 0}>
              <Printer className="mr-2 h-4 w-4" /> Print Labels
            </Button>
            <Button onClick={() => setAddDialogOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Product
            </Button>
          </div>
        </div>
         <Tabs value={activeFilter} onValueChange={(value) => setActiveFilter(value as FilterType)}>
          <Card>
            <CardHeader>
              <CardTitle>Product Inventory</CardTitle>
              <CardDescription>
                Filter and manage your product inventory.
              </CardDescription>
              <div className="pt-2 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                 <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                    <TabsList className="w-full md:w-auto grid grid-cols-3 md:grid-cols-5">
                        <TabsTrigger value="all" className="flex-1">All</TabsTrigger>
                        <TabsTrigger value="inStock" className="flex-1">In Stock</TabsTrigger>
                        <TabsTrigger value="outOfStock" className="flex-1">Out of Stock</TabsTrigger>
                        <TabsTrigger value="lowStock" className="flex-1">Low Stock</TabsTrigger>
                        <TabsTrigger value="shortExpiry" className="flex-1">Short Expiry</TabsTrigger>
                    </TabsList>
                 </div>
                <div className="relative w-full md:w-auto">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, category, etc..."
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
                        <TableHead className="text-right">Profit Margin</TableHead>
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
                        const profitMargin = product.price && product.costPrice ? ((product.price - product.costPrice) / product.price) * 100 : 0;
                        
                        let rowClass = '';
                        if (stockStatus.variant === 'destructive' || expiryStatus.variant === 'destructive') {
                            rowClass = 'bg-destructive/10 hover:bg-destructive/20';
                        }
                        
                        if (!rowClass && product.expiryDate) {
                          try {
                            const parsedDate = parseISO(product.expiryDate);
                            if (isValid(parsedDate)) {
                                const daysUntilExpiry = differenceInDays(parsedDate, new Date());
                                if (daysUntilExpiry <= 180 && daysUntilExpiry >= 0) {
                                  rowClass = 'bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900/50 dark:hover:bg-yellow-900/70';
                                }
                            }
                          } catch (e) { /* Do nothing, invalid date */ }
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
                            <TableCell className={`text-right font-medium ${profitMargin < 10 ? 'text-destructive' : 'text-green-600'}`}>
                                {profitMargin > 0 ? `${profitMargin.toFixed(1)}%` : 'N/A'}
                            </TableCell>
                            <TableCell className="text-center">{product.stock}</TableCell>
                            <TableCell>
                              <Badge variant={stockStatus.text === 'Critically Low' ? 'destructive' : stockStatus.variant}>
                                {stockStatus.text}
                              </Badge>
                            </TableCell>
                            <TableCell>
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Badge variant={expiryStatus.variant} className={expiryStatus.className}>
                                                {expiryStatus.text}
                                            </Badge>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            {expiryStatus.formattedDate ? (
                                                expiryStatus.text.startsWith('Expired') 
                                                    ? 'This product has passed its expiry date.' 
                                                    : `Expires on ${expiryStatus.formattedDate}`
                                            ) : (
                                                expiryStatus.text === 'Invalid Date' ? 'The expiry date is invalid.' : 'No expiry date set.'
                                            )}
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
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
      <AddProductDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
      />
      {importData && (
        <MapImportDialog
          isOpen={!!importData}
          onOpenChange={() => setImportData(null)}
          fileData={importData}
        />
      )}
    </>
  );
}
