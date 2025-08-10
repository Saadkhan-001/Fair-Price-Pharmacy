
'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { Download, Calendar as CalendarIcon, ChevronDown, Eye, Printer, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format, parseISO, startOfMonth } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings, AppSettingsProvider } from '@/context/app-settings-context';
import type { SalesRecord } from '@/context/app-settings-context';
import * as XLSX from 'xlsx';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BillView } from '@/components/bill-view';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AccessKeyDialog } from '@/components/access-key-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


export default function SalesPage() {
  const { settings, deleteSalesRecords } = useAppSettings();
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [recordToView, setRecordToView] = useState<SalesRecord | null>(null);
  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  const [isAccessDialogOpen, setAccessDialogOpen] = useState(false);
  const [isConfirmDeleteDialogOpen, setConfirmDeleteDialogOpen] = useState(false);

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

  const numSelected = useMemo(() => Object.values(selectedRows).filter(Boolean).length, [selectedRows]);
  
  const handleSelectAll = (checked: boolean) => {
    const newSelected: Record<string, boolean> = {};
    if (checked) {
      filteredSales.forEach(s => newSelected[s.id] = true);
    }
    setSelectedRows(newSelected);
  }

  const handleRowSelect = (saleId: string, checked: boolean) => {
    setSelectedRows(prev => ({...prev, [saleId]: checked}));
  }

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
            'Return Status': sale.returnInfo?.status,
            'Refunded Amount': sale.returnInfo?.refundedAmount,
            'Return Reason': sale.returnInfo?.reason,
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
    const printContent = document.getElementById('bill-to-print-invoice');
    if (printContent) {
      const newWindow = window.open('', '', 'height=800,width=800');
      if (newWindow) {
        newWindow.document.write('<html><head><title>Print Bill</title>');
        Array.from(document.styleSheets).forEach(styleSheet => {
          if (styleSheet.href) {
            const link = newWindow.document.createElement('link');
            link.rel = 'stylesheet';
            link.href = styleSheet.href;
            newWindow.document.head.appendChild(link);
          } else if (styleSheet.cssRules) {
            const style = newWindow.document.createElement('style');
            style.textContent = Array.from(styleSheet.cssRules).map(rule => rule.cssText).join('');
            newWindow.document.head.appendChild(style);
          }
        });
        newWindow.document.write('<style>@media print{body{-webkit-print-color-adjust: exact; print-color-adjust: exact;}}</style>');
        newWindow.document.write('</head><body>');
        newWindow.document.write(printContent.innerHTML);
        newWindow.document.write('</body></html>');
        newWindow.document.close();
        setTimeout(() => {
          if (!newWindow.closed) {
            newWindow.focus();
            newWindow.print();
            newWindow.close();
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

  const handleDeleteSelected = () => {
    const idsToDelete = Object.keys(selectedRows).filter(id => selectedRows[id]);
    deleteSalesRecords(idsToDelete);
    setSelectedRows({});
    toast({
        title: 'Sales Records Deleted',
        description: `${idsToDelete.length} record(s) have been deleted.`
    });
    setConfirmDeleteDialogOpen(false);
  }

  const handleBulkPrint = () => {
    const idsToPrint = Object.keys(selectedRows).filter(id => selectedRows[id]);
    const salesToPrint = filteredSales.filter(sale => idsToPrint.includes(sale.id));

    const printWindow = window.open('', '', 'height=800,width=800');
    if (printWindow) {
        printWindow.document.write('<html><head><title>Print Bills</title>');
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
        printWindow.document.write('<style>@media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .bill-container { page-break-after: always; margin: 20px; } }</style>');
        printWindow.document.write('</head><body><div id="print-root"></div></body></html>');
        printWindow.document.close();

        const printRoot = printWindow.document.getElementById('print-root');
        if (printRoot) {
            const root = createRoot(printRoot);
            root.render(
                <React.StrictMode>
                    <AppSettingsProvider>
                        {salesToPrint.map(sale => {
                            const { settings, info, type } = getBillSettingsForSale(sale);
                            return (
                                <div key={sale.id} className="bill-container">
                                    <BillView
                                        order={sale.items}
                                        total={sale.totalAmount}
                                        discount={sale.discount}
                                        billSettings={settings}
                                        orderId={sale.orderId}
                                        paymentMethod={sale.paymentMethod}
                                        cashierName={sale.cashier}
                                        sehatCardInfo={type === 'sehatCard' ? info : undefined}
                                        templateType={type}
                                    />
                                </div>
                            );
                        })}
                    </AppSettingsProvider>
                </React.StrictMode>
            );
        }

        setTimeout(() => {
            if (!printWindow.closed) {
                printWindow.focus();
                printWindow.print();
                printWindow.close();
            }
        }, 1000);
    }
  }

  const handleAccessSuccess = () => {
    setAccessDialogOpen(false);
    setConfirmDeleteDialogOpen(true);
  }

  return (
    <>
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-3xl font-bold tracking-tight">Sales History</h2>
      </div>

      <Card>
        <CardHeader className="no-print">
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
             {numSelected > 0 && (
                <div className="mt-4 flex items-center gap-4 p-2 rounded-md bg-muted/50">
                   <p className="text-sm font-medium">{numSelected} record(s) selected.</p>
                   <Button variant="outline" size="sm" onClick={handleBulkPrint}>
                        <Printer className="mr-2 h-4 w-4" /> Bulk Print
                   </Button>
                   <Button variant="destructive" size="sm" onClick={() => setAccessDialogOpen(true)}>
                        <Trash2 className="mr-2 h-4 w-4" /> Delete Selected
                   </Button>
                </div>
              )}
        </CardHeader>
        <CardContent className="pt-0 printable-area">
          <Table>
            <TableHeader>
              <TableRow>
                 <TableHead className="w-[40px] no-print">
                    <Checkbox
                        onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                        checked={numSelected > 0 && numSelected === filteredSales.length}
                        indeterminate={numSelected > 0 && numSelected < filteredSales.length}
                        aria-label="Select all"
                    />
                </TableHead>
                <TableHead className="w-[50px] no-print"></TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right no-print">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.map((sale) => (
                <React.Fragment key={sale.id}>
                    <TableRow className="cursor-pointer" data-state={selectedRows[sale.id] && 'selected'}>
                         <TableCell className="no-print">
                            <Checkbox
                                checked={selectedRows[sale.id] || false}
                                onCheckedChange={(checked) => handleRowSelect(sale.id, Boolean(checked))}
                                aria-label={`Select sale ${sale.orderId}`}
                            />
                        </TableCell>
                        <TableCell className="no-print" onClick={() => toggleRow(sale.orderId)}>
                            <Button variant="ghost" size="icon">
                                <ChevronDown className={`h-4 w-4 transition-transform ${expandedRows[sale.orderId] ? 'rotate-180' : ''}`} />
                            </Button>
                        </TableCell>
                        <TableCell className="font-medium">{sale.orderId}
                          {sale.returnInfo && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge variant="destructive" className="ml-2 cursor-help">{sale.returnInfo.status}</Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p className="max-w-xs">
                                    <strong>Reason:</strong> {sale.returnInfo.reason}<br/>
                                    <strong>Refunded:</strong> PKR {sale.returnInfo.refundedAmount.toFixed(2)} on {format(parseISO(sale.returnInfo.date), 'PP')}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                        </TableCell>
                        <TableCell>{sale.customerName}</TableCell>
                        <TableCell>{Array.isArray(sale.items) ? sale.items.reduce((acc, item) => acc + item.quantity, 0) : 0}</TableCell>
                        <TableCell><Badge variant="secondary">{sale.paymentMethod}</Badge></TableCell>
                        <TableCell className="text-right">PKR {typeof sale.totalAmount === 'number' ? (sale.totalAmount - (sale.returnInfo?.refundedAmount || 0)).toFixed(2) : '0.00'}</TableCell>
                        <TableCell>{format(parseISO(sale.date), 'PPpp')}</TableCell>
                        <TableCell className="text-right no-print">
                           <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleViewBill(sale); }}>
                                <Eye className="h-4 w-4" />
                            </Button>
                        </TableCell>
                    </TableRow>
                    {expandedRows[sale.orderId] && (
                        <TableRow className="bg-muted/50 hover:bg-muted/50 no-print">
                            <TableCell colSpan={9} className="p-0">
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
                        <TableCell colSpan={9} className="h-24 text-center">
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
            <div id="bill-to-print-invoice" className="max-h-[70vh] overflow-y-auto">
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
     <AccessKeyDialog
        isOpen={isAccessDialogOpen}
        onOpenChange={setAccessDialogOpen}
        onSuccess={handleAccessSuccess}
      />
      <AlertDialog open={isConfirmDeleteDialogOpen} onOpenChange={setConfirmDeleteDialogOpen}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the selected {numSelected} sales record(s).
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteSelected}>Delete</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
