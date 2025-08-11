
'use client';

import { useState, useMemo, useCallback } from 'react';
import { Download, Search, Calendar as CalendarIcon, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { differenceInDays, format, parseISO, startOfMonth } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


export default function LoadsheetPage() {
  const { settings, isLoaded } = useAppSettings();
  const { toast } = useToast();
  
  const [globalDateRange, setGlobalDateRange] = useState<{ from: Date | undefined, to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  
  const [stockSearchTerm, setStockSearchTerm] = useState('');
  const [sehatCardSearchTerm, setSehatCardSearchTerm] = useState('');

  // Memoized Data
  const filteredSalesData = useMemo(() => {
    return (settings.sales || [])
      .filter(sale => {
        const saleDate = parseISO(sale.date);
        const from = globalDateRange.from ? new Date(globalDateRange.from.setHours(0, 0, 0, 0)) : null;
        const to = globalDateRange.to ? new Date(globalDateRange.to.setHours(23, 59, 59, 999)) : null;
        if (from && saleDate < from) return false;
        if (to && saleDate > to) return false;
        return true;
      })
      .flatMap(sale => (sale.items || []).map(item => {
        const product = settings.inventory.find(p => p.id === item.id);
        return {
          id: `${sale.id}-${item.id}`,
          productId: item.id,
          productName: item.name,
          unitsSold: item.quantity,
          totalPrice: item.price * item.quantity,
          remainingStock: product?.stock ?? 0,
          date: sale.date,
        };
      }));
  }, [globalDateRange, settings.inventory, settings.sales]);


  const salesByProduct = useMemo(() => {
    const salesMap = new Map<string, number>();
    filteredSalesData.forEach(sale => {
      salesMap.set(sale.productId, (salesMap.get(sale.productId) || 0) + sale.unitsSold);
    });
    return salesMap;
  }, [filteredSalesData]);

  const filteredStock = useMemo(() => {
    let inventory = settings.inventory.map(p => ({
        ...p,
        unitsSold: salesByProduct.get(p.id) || 0,
    }));

    if (!stockSearchTerm) {
      return inventory;
    }
    return inventory.filter(p => p.name.toLowerCase().includes(stockSearchTerm.toLowerCase()));
  }, [settings.inventory, stockSearchTerm, salesByProduct]);

  const filteredWholesale = useMemo(() => {
     return (settings.wholesaleRecords || []).filter(record => {
        const recordDate = parseISO(record.date);
        const from = globalDateRange.from ? new Date(globalDateRange.from.setHours(0, 0, 0, 0)) : null;
        const to = globalDateRange.to ? new Date(globalDateRange.to.setHours(23, 59, 59, 999)) : null;
        if (from && recordDate < from) return false;
        if (to && recordDate > to) return false;
        return true;
      });
  }, [globalDateRange, settings.wholesaleRecords]);

  const filteredSehatCardRecords = useMemo(() => {
    return (settings.sehatCardRecords || []).filter(record => {
      const recordDate = parseISO(record.billDate);
      const from = globalDateRange.from ? new Date(globalDateRange.from.setHours(0, 0, 0, 0)) : null;
      const to = globalDateRange.to ? new Date(globalDateRange.to.setHours(23, 59, 59, 999)) : null;
      if (from && recordDate < from) return false;
      if (to && recordDate > to) return false;
      
      if (sehatCardSearchTerm) {
        const term = sehatCardSearchTerm.toLowerCase();
        return (
          record.name.toLowerCase().includes(term) ||
          record.cnicNumber.includes(term) ||
          record.billNumber.includes(term)
        );
      }
      return true;
    });
  }, [globalDateRange, sehatCardSearchTerm, settings.sehatCardRecords]);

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

  const handleExportPdf = useCallback(async (reportIds: string[]) => {
    const doc = new jsPDF();
    let isFirstPage = true;

    // Pre-load logo image data
    let logoData: string | null = null;
    if (settings.general.logoUrl) {
        try {
            const response = await fetch(settings.general.logoUrl);
            const blob = await response.blob();
            logoData = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (e) {
            console.error("Error loading logo for PDF", e);
        }
    }

    const addPageHeader = () => {
        if (!isFirstPage) doc.addPage();
        isFirstPage = false;
    };

    const addBrandingHeader = (doc: jsPDF) => {
        if (logoData) {
            doc.addImage(logoData, 'PNG', 15, 10, 20, 20);
        }
        doc.setFontSize(20).text(settings.general.storeName, logoData ? 40 : 15, 18);
        doc.setFontSize(10).text(settings.general.address, logoData ? 40 : 15, 24);
        doc.setFontSize(10).text(settings.general.phone, logoData ? 40 : 15, 29);
    };
    
    // Add branding header only once at the beginning
    if (reportIds.length > 0) {
        addBrandingHeader(doc);
    }

    const generateTable = (title: string, head: any[], body: any[][], doc: jsPDF) => {
        let startY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 15 : 45;
        
        if (startY > 250) { // check if there is enough space for a new table, otherwise add new page
            addPageHeader();
            startY = 20;
        }

        doc.setFontSize(16);
        doc.text(title, 14, startY);
        doc.setFontSize(10);
        const dateStr = `Report for: ${format(globalDateRange.from || new Date(), 'PPP')} to ${format(globalDateRange.to || new Date(), 'PPP')}`;
        doc.text(dateStr, 14, startY + 5);

        autoTable(doc, {
            head: head,
            body: body,
            startY: startY + 10,
            theme: 'grid',
            headStyles: { fillColor: [65, 65, 65] },
        });
    };
    
    let firstReportProcessed = false;
    const reports: {[key: string]: () => void} = {
        'stock-report': () => {
            if (firstReportProcessed) addPageHeader();
            generateTable('Stock Load Sheet', 
                [['S.No', 'Medicine', 'Sold', 'Manufacturer', 'Remaining', 'Manager Signature']],
                filteredStock.map((p, i) => [i + 1, p.name, p.unitsSold, p.manufacturer, p.stock, '']), doc);
            firstReportProcessed = true;
        },
        'sales-report': () => {
            if (firstReportProcessed) addPageHeader();
            generateTable('Sales Load Sheet',
                [['S.No', 'Medicine', 'Unit Sold', 'Total Sold Price', 'Remaining Stock', 'Manager Signature']],
                filteredSalesData.map((s, i) => [i + 1, s.productName, s.unitsSold, `PKR ${s.totalPrice.toFixed(2)}`, s.remainingStock, '']), doc);
            firstReportProcessed = true;
        },
        'wholesale-report': () => {
            if (firstReportProcessed) addPageHeader();
            generateTable('Wholesale Loadsheet',
                [['S.NO', 'Medicines', 'Units', 'Paid', 'Remaining', 'Bill #', 'Billed to', 'Date']],
                filteredWholesale.map((r, i) => [i + 1, r.medicines, r.units, `PKR ${r.paidAmount.toFixed(2)}`, `PKR ${(r.totalAmount - r.paidAmount).toFixed(2)}`, r.billNumber, r.billedTo, r.date]), doc);
            firstReportProcessed = true;
        },
        'sehat-card-report': () => {
            if (firstReportProcessed) addPageHeader();
            generateTable('Sehat Card Records',
                [['S.No', 'Name', 'CNIC Number', 'Bill #', 'Amount', 'Date']],
                filteredSehatCardRecords.map((r, i) => [i + 1, r.name, r.cnicNumber, r.billNumber, `PKR ${r.billAmount.toFixed(2)}`, new Date(r.billDate).toLocaleDateString()]), doc);
            firstReportProcessed = true;
        },
        'expiry-report': () => {
            if (firstReportProcessed) addPageHeader();
            generateTable('Expiry Report',
                [['S.NO', 'Product', 'Stock', 'Expiry Date', 'Days Left']],
                expiryReportItems.map((item, i) => [i + 1, item.name, item.stock, format(parseISO(item.expiryDate!), 'yyyy-MM-dd'), `${differenceInDays(parseISO(item.expiryDate!), new Date())} days`]), doc);
            firstReportProcessed = true;
        }
    };
    
    reportIds.forEach(id => {
        if(reports[id]) {
            reports[id]();
        }
    });

    doc.save(`Aura-POS-Reports-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    toast({ title: 'Success', description: 'Reports have been exported as a PDF.' });
  }, [toast, settings, globalDateRange, filteredStock, filteredSalesData, filteredWholesale, filteredSehatCardRecords, expiryReportItems]);
  

  if (!isLoaded) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Loadsheet & Reports</h1>
        <p>Loading data...</p>
      </div>
    );
  }
  
  const allReportIds = ['stock-report', 'sales-report', 'wholesale-report', 'sehat-card-report', 'expiry-report'];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-2">
      <Card className="no-print">
        <CardHeader>
          <CardTitle>Global Filters & Actions</CardTitle>
          <CardDescription>Apply filters or actions to all reports on this page.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-4 items-center">
           <Popover>
              <PopoverTrigger asChild>
                <Button id="date" variant={"outline"} className={cn("w-full md:w-[300px] justify-start text-left font-normal", !globalDateRange && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {globalDateRange?.from ? (globalDateRange.to ? (<>{format(globalDateRange.from, "LLL dd, y")} - {format(globalDateRange.to, "LLL dd, y")}</>) : (format(globalDateRange.from, "LLL dd, y"))) : (<span>Pick a date</span>)}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar initialFocus mode="range" defaultMonth={globalDateRange?.from} selected={globalDateRange} onSelect={setGlobalDateRange} numberOfMonths={2} />
              </PopoverContent>
            </Popover>
            <div className="flex gap-2 w-full md:w-auto">
                <Button variant="outline" className="w-full" onClick={() => handleExportPdf(allReportIds)}><Download className="mr-2 h-4 w-4" /> Download All as PDF</Button>
            </div>
        </CardContent>
      </Card>
      
      <div className="printable-area space-y-4">
          
          <Card className="printable-card" id="stock-report-card">
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-header">
                <div>
                    <CardTitle>Stock Load Sheet</CardTitle>
                    <CardDescription>A complete overview of your product inventory.</CardDescription>
                </div>
                <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto no-print">
                    <div className="relative w-full md:w-auto">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by product name..."
                            className="pl-8"
                            value={stockSearchTerm}
                            onChange={(e) => setStockSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button onClick={() => handleExportPdf(['stock-report'])} variant="outline" className="w-full md:w-auto">
                        <Download className="mr-2 h-4 w-4" /> Download PDF
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="card-content">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>S.No</TableHead>
                            <TableHead>Medicine</TableHead>
                            <TableHead>Sold</TableHead>
                            <TableHead>Manufacturer</TableHead>
                            <TableHead>Remaining</TableHead>
                            <TableHead>Manager Signature</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredStock.length > 0 ? (
                            filteredStock.map((product, index) => (
                                <TableRow key={product.id}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.unitsSold}</TableCell>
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
          
          <Card className="printable-card" id="sales-report-card">
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-header">
            <div>
                <CardTitle>Sales Load Sheet</CardTitle>
                <CardDescription>Review sales data for the selected period.</CardDescription>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto no-print">
                <Button onClick={() => handleExportPdf(['sales-report'])} variant="outline" className="w-full md:w-auto">
                <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
            </div>
            </CardHeader>
            <CardContent className="card-content">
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
                {filteredSalesData.length > 0 ? (
                    filteredSalesData.map((sale, index) => (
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
          
          <Card className="printable-card" id="wholesale-report-card">
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-header">
            <div>
                <CardTitle>Wholesale Loadsheet</CardTitle>
                <CardDescription>Review sales data for wholesale customers for the selected period.</CardDescription>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto no-print">
                <Button onClick={() => handleExportPdf(['wholesale-report'])} variant="outline" className="w-full md:w-auto">
                <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
            </div>
            </CardHeader>
            <CardContent className="card-content">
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

          <Card className="printable-card" id="sehat-card-report-card">
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-header">
                <div>
                    <CardTitle>Sehat Card Records</CardTitle>
                    <CardDescription>A log of all transactions processed via Sehat Card for the selected period.</CardDescription>
                </div>
                <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto no-print">
                    <div className="relative w-full md:w-auto">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search by name, CNIC, or bill number..." className="pl-8" value={sehatCardSearchTerm} onChange={e => setSehatCardSearchTerm(e.target.value)} />
                    </div>
                    <Button variant="outline" onClick={() => handleExportPdf(['sehat-card-report'])}>
                        <Download className="mr-2 h-4 w-4" /> Download PDF
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="card-content">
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

          <Card className="printable-card" id="expiry-report-card">
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-header">
            <div>
                <CardTitle>Expiry Reports</CardTitle>
                <CardDescription>
                Products sorted by their expiry date. Manage your stock proactively.
                </CardDescription>
            </div>
            <div className="flex items-center gap-2 no-print">
                <Button onClick={() => handleExportPdf(['expiry-report'])} variant="outline" className="w-full md:w-auto">
                <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
            </div>
            </CardHeader>
            <CardContent className="card-content">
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
    </div>
  );
}
