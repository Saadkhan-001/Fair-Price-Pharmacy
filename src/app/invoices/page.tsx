
'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Download, Calendar as CalendarIcon, ChevronDown, Eye, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format, parseISO, startOfMonth } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import type { SalesRecord } from '@/context/app-settings-context';
import * as XLSX from 'xlsx';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BillView } from '@/components/bill-view';


export default function SalesPage() {
  const { settings } = useAppSettings();
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [recordToView, setRecordToView] = useState<SalesRecord | null>(null);
  const { toast } = useToast();

  const filteredSales = useMemo(() => {
    return (settings.sales || []).filter(sale => {
      if (!sale?.date) return false;
      const saleDate = parseISO(sale.date);
      const from = dateRange.from ? new Date(dateRange.from.setHours(0, 0, 0, 0)) : null;
      const to = dateRange.to ? new Date(dateRange.to.setHours(23, 59, 59, 999)) : null;
      if (from && saleDate < from) return false;
      if (to && saleDate > to) return false;
      return true;
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [settings.sales, dateRange]);

  const handleExport = useCallback(() => {
    if (filteredSales.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Data',
        description: 'There is no sales data to export for the selected date range.',
      });
      return;
    }

    const dataToExport = filteredSales.flatMap(sale => 
        (sale.items || []).map(item => ({
            'Order ID': sale.orderId,
            'Date': format(parseISO(sale.date), 'yyyy-MM-dd HH:mm'),
            'Customer': sale.customerName,
            'Cashier': sale.cashier,
            'Payment Method': sale.paymentMethod,
            'Product ID': item.id,
            'Product Name': item.name,
            'Category': item.category,
            'Quantity': item.quantity,
            'Price per Unit': item.price,
            'Item Subtotal': item.price * item.quantity,
            'Order Subtotal': sale.subtotal,
            'Order Discount': sale.discount,
            'Order Total': sale.totalAmount,
        }))
    );

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Data');
    XLSX.writeFile(workbook, `sales-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast({
      title: 'Export Successful',
      description: 'Sales data has been exported to an Excel file.',
    });
  }, [filteredSales, toast]);
  
  const toggleRow = (orderId: string) => {
    setExpandedRows(prev => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const handleViewBill = (sale: SalesRecord) => {
    setRecordToView(sale);
  };
  
  const handlePrint = () => {
    const printContent = document.getElementById('bill-to-print-invoice')?.innerHTML;
    if (printContent) {
      const printWindow = window.open('', '', 'height=800,width=800');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Print Bill</title>');
        Array.from(document.styleSheets).forEach(styleSheet => {
          if (styleSheet.href) {
            const link = printWindow.document.createElement('link');
            link.rel = 'stylesheet';
            link.href = styleSheet.href;
            printWindow.document.head.appendChild(link);
          } else if (styleSheet.cssRules) {
            const style = printWindow.document.createElement('style');
            style.textContent = Array.from(styleSheet.cssRules).map(rule => rule.cssText).join('');
            printWindow.document.head.appendChild(style);
          }
        });
        printWindow.document.write('<style>body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 20px; }</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(printContent);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        
        setTimeout(() => {
            if (!printWindow.closed) {
                 printWindow.focus();
                 printWindow.print();
                 printWindow.close();
            }
        }, 500);
      }
    }
  };

  const getBillSettingsForSale = (sale: SalesRecord) => {
    if (sale.paymentMethod === 'Sehat Card') {
      const sehatCardRecord = settings.sehatCardRecords.find(r => r.billNumber === sale.orderId);
      if (sehatCardRecord) {
        return { settings: settings.sehatCard, info: sehatCardRecord, type: 'sehatCard' as const };
      }
    }
    // TODO: Add wholesale logic if needed
    return { settings: settings.general, info: undefined, type: 'general' as const };
  }

  return (
    <>
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Sales History</h2>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Filter & Export Sales Data</CardTitle>
            <CardDescription>Select a date range to view and export sales records.</CardDescription>
            <div className="pt-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button id="date" variant={"outline"} className={cn("w-full md:w-[300px] justify-start text-left font-normal", !dateRange && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (dateRange.to ? (<>{format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}</>) : (format(dateRange.from, "LLL dd, y"))) : (<span>Pick a date range</span>)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar initialFocus mode="range" defaultMonth={dateRange?.from} selected={dateRange} onSelect={setDateRange} numberOfMonths={2} />
                  </PopoverContent>
                </Popover>
                <Button onClick={handleExport}>
                    <Download className="mr-2 h-4 w-4" /> Export to Excel
                </Button>
            </div>
        </CardHeader>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.map((sale) => (
                <React.Fragment key={sale.id}>
                    <TableRow className="cursor-pointer" onClick={() => toggleRow(sale.orderId)}>
                        <TableCell>
                            <Button variant="ghost" size="icon">
                                <ChevronDown className={`h-4 w-4 transition-transform ${expandedRows[sale.orderId] ? 'rotate-180' : ''}`} />
                            </Button>
                        </TableCell>
                        <TableCell className="font-medium">{sale.orderId}</TableCell>
                        <TableCell>{sale.customerName}</TableCell>
                        <TableCell>{Array.isArray(sale.items) ? sale.items.reduce((acc, item) => acc + item.quantity, 0) : 0}</TableCell>
                        <TableCell><Badge variant="secondary">{sale.paymentMethod}</Badge></TableCell>
                        <TableCell className="text-right">PKR {typeof sale.totalAmount === 'number' ? sale.totalAmount.toFixed(2) : '0.00'}</TableCell>
                        <TableCell>{format(parseISO(sale.date), 'PPpp')}</TableCell>
                        <TableCell className="text-right">
                           <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleViewBill(sale); }}>
                                <Eye className="h-4 w-4" />
                            </Button>
                        </TableCell>
                    </TableRow>
                    {expandedRows[sale.orderId] && (
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableCell colSpan={8} className="p-0">
                                <div className="p-4">
                                    <h4 className="font-semibold mb-2 ml-4">Items for Order #{sale.orderId}</h4>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-[64px]"></TableHead>
                                                <TableHead>Product</TableHead>
                                                <TableHead className="text-center">Quantity</TableHead>
                                                <TableHead className="text-right">Unit Price</TableHead>
                                                <TableHead className="text-right">Subtotal</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {sale.items.map(item => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        <Image src={item.image} alt={item.name} width={40} height={40} className="rounded-md" />
                                                    </TableCell>
                                                    <TableCell>{item.name}</TableCell>
                                                    <TableCell className="text-center">{item.quantity}</TableCell>
                                                    <TableCell className="text-right">PKR {item.price.toFixed(2)}</TableCell>
                                                    <TableCell className="text-right">PKR {(item.price * item.quantity).toFixed(2)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </React.Fragment>
              ))}
                {filteredSales.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center">
                            No sales records found for the selected period.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    <Dialog open={!!recordToView} onOpenChange={(open) => !open && setRecordToView(null)}>
        <DialogContent className="max-w-xs p-2">
            <DialogHeader className="flex flex-row justify-between items-center p-4">
                <DialogTitle>Bill Preview</DialogTitle>
                <Button variant="outline" size="sm" onClick={handlePrint}>
                    <Printer className="mr-2 h-4 w-4" /> Print
                </Button>
            </DialogHeader>
            <div className="max-h-[70vh] overflow-y-auto" id="bill-to-print-invoice">
                {recordToView && (() => {
                    const { settings, info, type } = getBillSettingsForSale(recordToView);
                    return (
                        <BillView
                            order={recordToView.items}
                            total={recordToView.totalAmount}
                            discount={recordToView.discount}
                            billSettings={settings}
                            orderId={recordToView.orderId}
                            paymentMethod={recordToView.paymentMethod}
                            cashierName={recordToView.cashier}
                            sehatCardInfo={type === 'sehatCard' ? info : undefined}
                            templateType={type}
                        />
                    );
                })()}
            </div>
        </DialogContent>
    </Dialog>
    </>
  );
}

    