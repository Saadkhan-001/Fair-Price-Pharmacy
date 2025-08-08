
'use client';

import { useState, useMemo, useCallback } from 'react';
import { Download, Sparkles, Search, Printer, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { differenceInDays, format, parseISO, startOfMonth } from 'date-fns';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/products';
import { generateLoadsheet, type GenerateLoadsheetOutput } from '@/ai/flows/generate-loadsheet-flow';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { sales, type SalesRecord } from '@/lib/sales';
import { wholesaleRecords, type WholesaleRecord } from '@/lib/wholesale';

const sehatCardRecords = [
    {
        name: 'Ahmad Wali',
        phoneNumber: '0300-1112233',
        cnicNumber: '17301-1234567-1',
        block: 'A',
        sehatCardNumber: 'SC-1001',
        billNumber: 'FPP-101',
        billAmount: 4500.00,
        billDate: '2024-05-28',
    },
    {
        name: 'Fatima Bibi',
        phoneNumber: '0333-9876543',
        cnicNumber: '17301-7654321-2',
        block: 'B',
        sehatCardNumber: 'SC-1002',
        billNumber: 'FPP-105',
        billAmount: 8250.50,
        billDate: '2024-05-29',
    },
    {
        name: 'Zarak Khan',
        phoneNumber: '0321-5554433',
        cnicNumber: '17301-1122334-5',
        block: 'C',
        sehatCardNumber: 'SC-1003',
        billNumber: 'FPP-112',
        billAmount: 12300.00,
        billDate: '2024-05-30',
    },
     {
        name: 'Aisha Noor',
        phoneNumber: '0345-6677889',
        cnicNumber: '17301-9988776-6',
        block: 'A',
        sehatCardNumber: 'SC-1004',
        billNumber: 'FPP-115',
        billAmount: 2100.75,
        billDate: '2024-06-01',
    },
];

export default function LoadsheetPage() {
  const { settings, isLoaded } = useAppSettings();
  const { toast } = useToast();
  const [generatedLoadsheet, setGeneratedLoadsheet] = useState<GenerateLoadsheetOutput | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [dateRange, setDateRange] = useState<{ from: Date | undefined, to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [stockSearchTerm, setStockSearchTerm] = useState('');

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

  const expiryReportItems = useMemo(() => {
    if (!isLoaded) return [];
    return settings.inventory
        .filter(product => product.expiryDate)
        .sort((a, b) => {
            const aDate = parseISO(a.expiryDate!);
            const bDate = parseISO(b.expiryDate!);
            return aDate.getTime() - bDate.getTime();
        });
  }, [settings.inventory, isLoaded]);

  const filteredSales = useMemo(() => {
    return sales
      .filter(sale => {
        const saleDate = parseISO(sale.date);
        const from = dateRange.from ? new Date(dateRange.from.setHours(0, 0, 0, 0)) : null;
        const to = dateRange.to ? new Date(dateRange.to.setHours(23, 59, 59, 999)) : null;
        if (from && saleDate < from) return false;
        if (to && saleDate > to) return false;
        return true;
      })
      .map(sale => {
          const product = settings.inventory.find(p => p.id === sale.productId);
          return {
              ...sale,
              productName: product?.name || 'Unknown',
              remainingStock: product?.stock ?? 0,
          }
      });
  }, [dateRange, settings.inventory]);

  const filteredStock = useMemo(() => {
    if (!stockSearchTerm) {
      return settings.inventory;
    }
    return settings.inventory.filter(p => p.name.toLowerCase().includes(stockSearchTerm.toLowerCase()));
  }, [settings.inventory, stockSearchTerm]);
  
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

  const handleExportSales = useCallback(() => {
    const worksheet = XLSX.utils.json_to_sheet(filteredSales.map((s, i) => ({
        'S.no': i + 1,
        'Medicine': s.productName,
        'Unit Sold': s.unitsSold,
        'Total Sale Price': s.totalPrice,
        'Remaining Stock': s.remainingStock,
        'Date': format(parseISO(s.date), 'yyyy-MM-dd'),
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Report');
    XLSX.writeFile(workbook, `sales-report-${format(dateRange.from || new Date(), 'yyyy-MM-dd')}-to-${format(dateRange.to || new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast({
      title: 'Success',
      description: 'Sales report has been exported.',
    });
  }, [filteredSales, dateRange, toast]);

  const handleExportWholesale = useCallback(() => {
    const worksheet = XLSX.utils.json_to_sheet(wholesaleRecords.map((r, i) => ({
        'S.NO': i + 1,
        'Medicines': r.medicines,
        'Units': r.units,
        'Paid Amount': r.paidAmount,
        'Remaining Amount': r.totalAmount - r.paidAmount,
        'Bill #': r.billNumber,
        'Received by': r.receivedBy,
        'Billed to': r.billedTo,
        'Date': r.date,
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Wholesale Report');
    XLSX.writeFile(workbook, `wholesale-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    toast({
      title: 'Success',
      description: 'Wholesale report has been exported.',
    });
  }, [toast]);

  const handleExportStock = useCallback(() => {
    const stockToExport = stockSearchTerm ? filteredStock : settings.inventory;
    const worksheet = XLSX.utils.json_to_sheet(stockToExport.map((p, i) => ({
      'S.No': i + 1,
      'Medicine': p.name,
      'Total Stock': p.stock,
      'Manufacturer': p.manufacturer,
      'Remaining after Sale': p.stock,
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock Report');
    XLSX.writeFile(workbook, 'stock-report.xlsx');
    toast({
      title: 'Success',
      description: 'Stock report has been exported.',
    });
  }, [settings.inventory, filteredStock, stockSearchTerm, toast]);

  const handleExportExpiry = useCallback(() => {
    if (expiryReportItems.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Data to Export',
        description: 'There are no products with expiry dates to export.',
      });
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(
      expiryReportItems.map((item, index) => ({
        'S.NO': index + 1,
        'Product': item.name,
        'Stock': item.stock,
        'Expiry Date': format(parseISO(item.expiryDate!), 'yyyy-MM-dd'),
        'Days Left': differenceInDays(parseISO(item.expiryDate!), new Date()),
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Expiry Report');
    XLSX.writeFile(workbook, `expiry-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    toast({
      title: 'Success',
      description: 'Expiry report has been exported.',
    });
  }, [expiryReportItems, toast]);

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
        <h1 className="text-3xl font-bold tracking-tight">Loadsheet & Reports</h1>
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

      <Card>
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
                <CardTitle>Stock Load Sheet</CardTitle>
                <CardDescription>A complete overview of your product inventory.</CardDescription>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
                <div className="relative w-full md:w-auto">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by product name..."
                        className="pl-8"
                        value={stockSearchTerm}
                        onChange={(e) => setStockSearchTerm(e.target.value)}
                    />
                </div>
                <Button onClick={handleExportStock} variant="outline" className="w-full md:w-auto">
                    <Download className="mr-2 h-4 w-4" /> Export
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>S.No</TableHead>
                        <TableHead>Medicine</TableHead>
                        <TableHead>Total Stock</TableHead>
                        <TableHead>Manufacturer</TableHead>
                        <TableHead>Remaining after Sale</TableHead>
                        <TableHead>Manager Signature</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredStock.length > 0 ? (
                        filteredStock.map((product, index) => (
                            <TableRow key={product.id}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell className="font-medium">{product.name}</TableCell>
                                <TableCell>{product.stock}</TableCell>
                                <TableCell>{product.manufacturer}</TableCell>
                                <TableCell>{product.stock}</TableCell>
                                <TableCell></TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                No stock data found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <CardTitle>Sales Load Sheet</CardTitle>
            <CardDescription>Review sales data for a specific period.</CardDescription>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-full md:w-[300px] justify-start text-left font-normal",
                    !dateRange && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
            <Button onClick={handleExportSales} variant="outline" className="w-full md:w-auto">
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>S.no</TableHead>
                <TableHead>Medicine</TableHead>
                <TableHead>Unit Sold</TableHead>
                <TableHead>Total Sold Price</TableHead>
                <TableHead>Remaining Stock</TableHead>
                <TableHead>Manager Signature</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.length > 0 ? (
                filteredSales.map((sale, index) => (
                  <TableRow key={sale.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{sale.productName}</TableCell>
                    <TableCell>{sale.unitsSold}</TableCell>
                    <TableCell>PKR {sale.totalPrice.toFixed(2)}</TableCell>
                    <TableCell>{sale.remainingStock}</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No sales data found for the selected period.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <CardTitle>Wholesale Loadsheet</CardTitle>
            <CardDescription>Review sales data for wholesale customers.</CardDescription>
          </div>
          <Button onClick={handleExportWholesale} variant="outline" className="w-full md:w-auto">
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>S.NO</TableHead>
                <TableHead>Medicines</TableHead>
                <TableHead>Units</TableHead>
                <TableHead>Paid Amount</TableHead>
                <TableHead>Remaining Amount</TableHead>
                <TableHead>Bill #</TableHead>
                <TableHead>Received by</TableHead>
                <TableHead>Billed to</TableHead>
                <TableHead>Manager Signature</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wholesaleRecords.length > 0 ? (
                wholesaleRecords.map((record, index) => (
                  <TableRow key={record.billNumber}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{record.medicines}</TableCell>
                    <TableCell>{record.units}</TableCell>
                    <TableCell>PKR {record.paidAmount.toFixed(2)}</TableCell>
                    <TableCell>PKR {(record.totalAmount - record.paidAmount).toFixed(2)}</TableCell>
                    <TableCell>{record.billNumber}</TableCell>
                    <TableCell>{record.receivedBy}</TableCell>
                    <TableCell>{record.billedTo}</TableCell>
                    <TableCell></TableCell>
                    <TableCell>{record.date}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={10} className="h-24 text-center">
                    No wholesale data found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>


      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Sehat Card Records</CardTitle>
                <CardDescription>A log of all transactions processed via Sehat Card.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" /> Export
                </Button>
                <Button>
                    <Printer className="mr-2 h-4 w-4" /> Print Report
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            <div className="flex items-center gap-4 mb-4">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by name, CNIC, or bill number..." className="pl-8" />
                </div>
            </div>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead className="w-[50px]">S.No</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>CNIC Number</TableHead>
                    <TableHead>Block</TableHead>
                    <TableHead>Sehat Card #</TableHead>
                    <TableHead>Bill #</TableHead>
                    <TableHead className="text-right">Bill Amount</TableHead>
                    <TableHead>Bill Date</TableHead>
                    <TableHead>Manager Sign</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {sehatCardRecords.map((record, index) => (
                    <TableRow key={record.billNumber}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{record.name}</TableCell>
                        <TableCell>{record.phoneNumber}</TableCell>
                        <TableCell>{record.cnicNumber}</TableCell>
                        <TableCell>{record.block}</TableCell>
                        <TableCell>{record.sehatCardNumber}</TableCell>
                        <TableCell><Badge variant="secondary">{record.billNumber}</Badge></TableCell>
                        <TableCell className="text-right">PKR {record.billAmount.toFixed(2)}</TableCell>
                        <TableCell>{new Date(record.billDate).toLocaleDateString()}</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <CardTitle>Expiry Reports</CardTitle>
            <CardDescription>
              Products sorted by their expiry date. Manage your stock proactively.
            </CardDescription>
          </div>
          <Button onClick={handleExportExpiry} variant="outline" className="w-full md:w-auto">
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>S.NO</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead className="text-center">Days Left</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expiryReportItems.length > 0 ? (
                expiryReportItems.map((product, index) => {
                  const daysLeft = differenceInDays(parseISO(product.expiryDate!), new Date());
                  let rowClass = '';
                  if (daysLeft < 0) {
                      rowClass = 'bg-red-200/50 dark:bg-red-900/50';
                  } else if (daysLeft <= 30) {
                      rowClass = 'bg-yellow-100/50 dark:bg-yellow-900/50';
                  } else if (daysLeft <= 90) {
                      rowClass = 'bg-blue-100/50 dark:bg-blue-900/50';
                  }

                  return (
                    <TableRow key={product.id} className={rowClass}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-center">{product.stock}</TableCell>
                      <TableCell>{format(parseISO(product.expiryDate!), 'dd MMM, yyyy')}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={daysLeft < 30 ? 'destructive' : 'secondary'}>
                            {daysLeft < 0 ? `Expired` : `${daysLeft} days`}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No products with expiry dates found.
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
