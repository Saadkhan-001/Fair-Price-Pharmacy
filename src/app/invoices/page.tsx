
'use client';

import { useState, useMemo, useCallback } from 'react';
import { Download, Calendar as CalendarIcon } from 'lucide-react';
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

export default function SalesPage() {
  const { settings } = useAppSettings();
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const { toast } = useToast();

  const filteredSales = useMemo(() => {
    return (settings.sales || []).filter(sale => {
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
    const worksheet = XLSX.utils.json_to_sheet(filteredSales);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Data');
    XLSX.writeFile(workbook, `sales-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast({
      title: 'Export Successful',
      description: 'Sales data has been exported to an Excel file.',
    });
  }, [filteredSales, toast]);
  
  return (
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
                    <Download className="mr-2 h-4 w-4" /> Export to CSV
                </Button>
            </div>
        </CardHeader>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Product Name</TableHead>
                <TableHead>Units Sold</TableHead>
                <TableHead>Total Price</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-medium">{sale.orderId}</TableCell>
                  <TableCell>{sale.productName}</TableCell>
                  <TableCell>{sale.unitsSold}</TableCell>
                  <TableCell className="text-right">PKR {sale.totalPrice.toFixed(2)}</TableCell>
                  <TableCell>{format(parseISO(sale.date), 'PPpp')}</TableCell>
                </TableRow>
              ))}
                {filteredSales.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No sales records found for the selected period.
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
