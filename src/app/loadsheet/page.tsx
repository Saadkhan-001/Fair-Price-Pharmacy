
'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import { Download, Search, Printer, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { differenceInDays, format, parseISO, startOfMonth } from 'date-fns';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { sales, type SalesRecord } from '@/lib/sales';
import { wholesaleRecords, type WholesaleRecord } from '@/lib/wholesale';
import { sehatCardRecords } from '@/lib/sehat-card-records';
import { useReactToPrint } from 'react-to-print';


export default function LoadsheetPage() {
  const { settings, isLoaded } = useAppSettings();
  const { toast } = useToast();
  
  const [salesDateRange, setSalesDateRange] = useState<{ from: Date | undefined, to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [wholesaleDateRange, setWholesaleDateRange] = useState<{ from: Date | undefined, to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [sehatCardDateRange, setSehatCardDateRange] = useState<{ from: Date | undefined, to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  
  const [stockSearchTerm, setStockSearchTerm] = useState('');
  const [sehatCardSearchTerm, setSehatCardSearchTerm] = useState('');

  const stockPrintRef = useRef<HTMLDivElement>(null);
  const salesPrintRef = useRef<HTMLDivElement>(null);
  const wholesalePrintRef = useRef<HTMLDivElement>(null);
  const sehatCardPrintRef = useRef<HTMLDivElement>(null);
  const expiryPrintRef = useRef<HTMLDivElement>(null);

  const handlePrint = (printRef: React.RefObject<HTMLDivElement>) => {
    const handlePrintFn = useReactToPrint({
      content: () => printRef.current,
    });
    handlePrintFn();
  };

  // Memoized Data
  const filteredStock = useMemo(() => {
    if (!stockSearchTerm) {
      return settings.inventory;
    }
    return settings.inventory.filter(p => p.name.toLowerCase().includes(stockSearchTerm.toLowerCase()));
  }, [settings.inventory, stockSearchTerm]);

  const filteredSales = useMemo(() => {
    return sales
      .filter(sale => {
        const saleDate = parseISO(sale.date);
        const from = salesDateRange.from ? new Date(salesDateRange.from.setHours(0, 0, 0, 0)) : null;
        const to = salesDateRange.to ? new Date(salesDateRange.to.setHours(23, 59, 59, 999)) : null;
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
  }, [salesDateRange, settings.inventory]);

  const filteredWholesale = useMemo(() => {
     return wholesaleRecords.filter(record => {
        const recordDate = parseISO(record.date);
        const from = wholesaleDateRange.from ? new Date(wholesaleDateRange.from.setHours(0, 0, 0, 0)) : null;
        const to = wholesaleDateRange.to ? new Date(wholesaleDateRange.to.setHours(23, 59, 59, 999)) : null;
        if (from && recordDate < from) return false;
        if (to && recordDate > to) return false;
        return true;
      });
  }, [wholesaleDateRange]);

  const filteredSehatCardRecords = useMemo(() => {
    return sehatCardRecords.filter(record => {
      const recordDate = parseISO(record.billDate);
      const from = sehatCardDateRange.from ? new Date(sehatCardDateRange.from.setHours(0, 0, 0, 0)) : null;
      const to = sehatCardDateRange.to ? new Date(sehatCardDateRange.to.setHours(23, 59, 59, 999)) : null;
      if (from && recordDate < from) return false;
      if (to && recordDate > to) return false;
      
      if (sehatCardSearchTerm) {
        const term = sehatCardSearchTerm.toLowerCase();
        return (
          record.name.toLowerCase().includes(term) ||
          record.cnicNumber.toLowerCase().includes(term) ||
          record.billNumber.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [sehatCardDateRange, sehatCardSearchTerm]);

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


  // Export Handlers
  const handleExport = useCallback((data: any[], fileName: string, sheetName: string) => {
    if (data.length === 0) {
      toast({ variant: 'destructive', title: 'No Data', description: 'There is no data to export for the selected criteria.' });
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
    toast({ title: 'Success', description: `${sheetName} has been exported.` });
  }, [toast]);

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
                <Button onClick={() => handlePrint(stockPrintRef)} variant="outline" className="w-full md:w-auto">
                    <Printer className="mr-2 h-4 w-4" /> Print
                </Button>
                <Button onClick={() => handleExport(
                    filteredStock.map((p, i) => ({'S.No': i + 1, 'Medicine': p.name, 'Total Stock': p.stock, 'Manufacturer': p.manufacturer, 'Remaining after Sale': p.stock})), 
                    'stock-report', 
                    'Stock Report'
                )} variant="outline" className="w-full md:w-auto">
                    <Download className="mr-2 h-4 w-4" /> Export
                </Button>
            </div>
        </CardHeader>
        <CardContent ref={stockPrintRef}>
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
                <Button id="date" variant={"outline"} className={cn("w-full md:w-[300px] justify-start text-left font-normal", !salesDateRange && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {salesDateRange?.from ? (salesDateRange.to ? (<>{format(salesDateRange.from, "LLL dd, y")} - {format(salesDateRange.to, "LLL dd, y")}</>) : (format(salesDateRange.from, "LLL dd, y"))) : (<span>Pick a date</span>)}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar initialFocus mode="range" defaultMonth={salesDateRange?.from} selected={salesDateRange} onSelect={setSalesDateRange} numberOfMonths={2} />
              </PopoverContent>
            </Popover>
            <Button onClick={() => handlePrint(salesPrintRef)} variant="outline" className="w-full md:w-auto"><Printer className="mr-2 h-4 w-4" /> Print</Button>
            <Button onClick={() => handleExport(
                filteredSales.map((s, i) => ({'S.no': i + 1, 'Medicine': s.productName, 'Unit Sold': s.unitsSold, 'Total Sale Price': s.totalPrice, 'Remaining Stock': s.remainingStock, 'Date': format(parseISO(s.date), 'yyyy-MM-dd')})),
                `sales-report-${format(salesDateRange.from || new Date(), 'yyyy-MM-dd')}-to-${format(salesDateRange.to || new Date(), 'yyyy-MM-dd')}`,
                'Sales Report'
            )} variant="outline" className="w-full md:w-auto">
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
          </div>
        </CardHeader>
        <CardContent ref={salesPrintRef}>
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
           <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
            <Popover>
              <PopoverTrigger asChild>
                <Button id="wholesale-date" variant={"outline"} className={cn("w-full md:w-[300px] justify-start text-left font-normal", !wholesaleDateRange && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {wholesaleDateRange?.from ? (wholesaleDateRange.to ? (<>{format(wholesaleDateRange.from, "LLL dd, y")} - {format(wholesaleDateRange.to, "LLL dd, y")}</>) : (format(wholesaleDateRange.from, "LLL dd, y"))) : (<span>Pick a date</span>)}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar initialFocus mode="range" defaultMonth={wholesaleDateRange?.from} selected={wholesaleDateRange} onSelect={setWholesaleDateRange} numberOfMonths={2} />
              </PopoverContent>
            </Popover>
             <Button onClick={() => handlePrint(wholesalePrintRef)} variant="outline" className="w-full md:w-auto"><Printer className="mr-2 h-4 w-4" /> Print</Button>
            <Button onClick={() => handleExport(
                filteredWholesale.map((r, i) => ({'S.NO': i + 1, 'Medicines': r.medicines, 'Units': r.units, 'Paid Amount': r.paidAmount, 'Remaining Amount': r.totalAmount - r.paidAmount, 'Bill #': r.billNumber, 'Received by': r.receivedBy, 'Billed to': r.billedTo, 'Date': r.date})),
                'wholesale-report', 
                'Wholesale Report'
            )} variant="outline" className="w-full md:w-auto">
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
          </div>
        </CardHeader>
        <CardContent ref={wholesalePrintRef}>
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
              {filteredWholesale.length > 0 ? (
                filteredWholesale.map((record, index) => (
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
                    No wholesale data found for the selected period.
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
                <CardTitle>Sehat Card Records</CardTitle>
                <CardDescription>A log of all transactions processed via Sehat Card.</CardDescription>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
                 <div className="relative w-full md:w-auto">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by name, CNIC, or bill number..." className="pl-8" value={sehatCardSearchTerm} onChange={e => setSehatCardSearchTerm(e.target.value)} />
                </div>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button id="sehatcard-date" variant={"outline"} className={cn("w-full md:w-[300px] justify-start text-left font-normal", !sehatCardDateRange && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {sehatCardDateRange?.from ? (sehatCardDateRange.to ? (<>{format(sehatCardDateRange.from, "LLL dd, y")} - {format(sehatCardDateRange.to, "LLL dd, y")}</>) : (format(sehatCardDateRange.from, "LLL dd, y"))) : (<span>Pick a date</span>)}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                        <Calendar initialFocus mode="range" defaultMonth={sehatCardDateRange?.from} selected={sehatCardDateRange} onSelect={setSehatCardDateRange} numberOfMonths={2} />
                    </PopoverContent>
                </Popover>
                <Button variant="outline" onClick={() => handlePrint(sehatCardPrintRef)}>
                    <Printer className="mr-2 h-4 w-4" /> Print Report
                </Button>
                 <Button variant="outline" onClick={() => handleExport(
                    filteredSehatCardRecords.map((r, i) => ({ 'S.No': i + 1, 'Name': r.name, 'Phone Number': r.phoneNumber, 'CNIC Number': r.cnicNumber, 'Block': r.block, 'Sehat Card #': r.sehatCardNumber, 'Bill #': r.billNumber, 'Bill Amount': r.billAmount, 'Bill Date': r.billDate})),
                    'sehat-card-report',
                    'Sehat Card Report'
                 )}>
                    <Download className="mr-2 h-4 w-4" /> Export
                </Button>
            </div>
        </CardHeader>
        <CardContent ref={sehatCardPrintRef}>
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
                {filteredSehatCardRecords.length > 0 ? filteredSehatCardRecords.map((record, index) => (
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
                )) : (
                     <TableRow>
                        <TableCell colSpan={10} className="h-24 text-center">
                            No Sehat Card records found for the selected criteria.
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
            <CardTitle>Expiry Reports</CardTitle>
            <CardDescription>
              Products sorted by their expiry date. Manage your stock proactively.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => handlePrint(expiryPrintRef)} variant="outline"><Printer className="mr-2 h-4 w-4" /> Print Report</Button>
            <Button onClick={() => handleExport(
                expiryReportItems.map((item, index) => ({'S.NO': index + 1, 'Product': item.name, 'Stock': item.stock, 'Expiry Date': format(parseISO(item.expiryDate!), 'yyyy-MM-dd'), 'Days Left': differenceInDays(parseISO(item.expiryDate!), new Date())})),
                'expiry-report',
                'Expiry Report'
            )} variant="outline" className="w-full md:w-auto">
              <Download className="mr-2 h-4 w-4" /> Export Report
            </Button>
          </div>
        </CardHeader>
        <CardContent ref={expiryPrintRef}>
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
