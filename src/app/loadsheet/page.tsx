
'use client';

import { useState, useMemo, useCallback } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { differenceInDays, format, parseISO } from 'date-fns';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/products';
import { generateLoadsheet, type GenerateLoadsheetOutput } from '@/ai/flows/generate-loadsheet-flow';

export default function LoadsheetPage() {
  const { settings, isLoaded } = useAppSettings();
  const { toast } = useToast();
  const [generatedLoadsheet, setGeneratedLoadsheet] = useState<GenerateLoadsheetOutput | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const loadsheetItems = useMemo(() => {
    if (!isLoaded) return [];
    return settings.inventory.filter(product => {
      const isLowStock = product.stock < 10;
      const daysUntilExpiry = product.expiryDate ? differenceInDays(parseISO(product.expiryDate), new Date()) : Infinity;
      const isShortExpiry = daysUntilExpiry <= 30;
      return isLowStock || isShortExpiry;
    }).sort((a, b) => {
        const aDays = a.expiryDate ? differenceInDays(parseISO(a.expiryDate), new Date()) : Infinity;
        const bDays = b.expiryDate ? differenceInDays(parseISO(b.expiryDate), new Date()) : Infinity;
        if (aDays !== bDays) return aDays - bDays;
        return a.stock - b.stock;
    });
  }, [settings.inventory, isLoaded]);
  
  const handleExport = useCallback(() => {
    if (loadsheetItems.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No Items to Export',
            description: 'The loadsheet is currently empty.',
        });
        return;
    }
    const worksheetData = loadsheetItems.map(item => ({
        'Product Name': item.name,
        'Batch #': item.batchNumber,
        'Stock Level': item.stock,
        'Expiry Date': item.expiryDate ? format(parseISO(item.expiryDate), 'yyyy-MM-dd') : 'N/A',
        'Reason': `${item.stock < 10 ? 'Low Stock' : ''}${item.stock < 10 && (item.expiryDate ? differenceInDays(parseISO(item.expiryDate), new Date()) <= 30 : false) ? ', ' : ''}${item.expiryDate ? (differenceInDays(parseISO(item.expiryDate), new Date()) <= 30 ? 'Short Expiry' : '') : ''}`
    }));
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Loadsheet');
    XLSX.writeFile(workbook, `loadsheet-${new Date().toISOString().split('T')[0]}.xlsx`);
     toast({
      title: 'Success',
      description: 'Loadsheet data has been exported.',
    });
  }, [loadsheetItems, toast]);

  const handleGenerateLoadsheet = async () => {
    setIsGenerating(true);
    setGeneratedLoadsheet(null);
    try {
      const relevantInventory = settings.inventory.filter((p: Product) => {
        const isLowStock = p.stock < 10;
        const daysUntilExpiry = p.expiryDate ? differenceInDays(parseISO(p.expiryDate), new Date()) : Infinity;
        const isShortExpiry = daysUntilExpiry <= 30;
        return isLowStock || isShortExpiry;
      });

      if (relevantInventory.length === 0) {
        toast({
          variant: 'default',
          title: 'No Items to Process',
          description: 'Your inventory is in good shape! Nothing to generate a loadsheet for.'
        });
        setIsGenerating(false);
        return;
      }
      
      const result = await generateLoadsheet(relevantInventory);
      setGeneratedLoadsheet(result);
      toast({
          title: 'Loadsheet Generated',
          description: 'AI has analyzed your inventory and created a loadsheet.'
      });
    } catch (error) {
      console.error('Error generating loadsheet:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'Could not generate the AI loadsheet. Please try again.'
      });
    }
    setIsGenerating(false);
  }

  if (!isLoaded) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Loadsheet</h1>
        <p>Loading data...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-2">
      {generatedLoadsheet && (
        <Card className="mb-4 bg-primary/10 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="text-primary" /> AI Generated Loadsheet</CardTitle>
            <CardDescription>{generatedLoadsheet.summary}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">🔥 Critical Items (Top 3)</h3>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {generatedLoadsheet.criticalItems.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">✅ Recommendations</h3>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {generatedLoadsheet.recommendations.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="flex flex-row items-start md:items-center justify-between gap-4">
            <div>
                <CardTitle>Daily Loadsheet</CardTitle>
                <CardDescription>Products requiring attention (low stock or short expiry). View the raw data below or generate an AI summary.</CardDescription>
            </div>
            <div className="flex flex-col md:flex-row gap-2">
                 <Button onClick={handleGenerateLoadsheet} disabled={isGenerating}>
                    <Sparkles className="mr-2 h-4 w-4" /> {isGenerating ? 'Generating...' : 'Generate Loadsheet'}
                </Button>
                <Button onClick={handleExport} variant="outline" disabled={loadsheetItems.length === 0}>
                    <Download className="mr-2 h-4 w-4" /> Download 
                </Button>
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Batch #</TableHead>
                <TableHead className="text-center">Current Stock</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Reason for Loading</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadsheetItems.length > 0 ? (
                loadsheetItems.map((product) => {
                    const isLowStock = product.stock < 10;
                    const daysUntilExpiry = product.expiryDate ? differenceInDays(parseISO(product.expiryDate), new Date()) : Infinity;
                    const isShortExpiry = daysUntilExpiry <= 30;

                    return (
                        <TableRow key={product.id}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.batchNumber}</TableCell>
                            <TableCell className="text-center">{product.stock}</TableCell>
                            <TableCell>
                                {product.expiryDate ? format(parseISO(product.expiryDate), 'dd MMM, yyyy') : 'N/A'}
                            </TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    {isLowStock && <Badge variant="destructive">Low Stock</Badge>}
                                    {isShortExpiry && <Badge variant="secondary">Short Expiry</Badge>}
                                </div>
                            </TableCell>
                        </TableRow>
                    )
                })
              ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No products require attention at the moment. The loadsheet is empty.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
