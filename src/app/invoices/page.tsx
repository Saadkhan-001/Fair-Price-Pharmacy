
'use client';

import { useState, useMemo } from 'react';
import { PlusCircle, MoreHorizontal, Download, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { invoices as allInvoices, type Invoice } from '@/lib/invoices';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format, parseISO, startOfMonth } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(allInvoices);
  const [selectedInvoices, setSelectedInvoices] = useState<Record<string, boolean>>({});
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const { toast } = useToast();

  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      const invoiceDate = parseISO(invoice.date);
      const from = dateRange.from ? new Date(dateRange.from.setHours(0, 0, 0, 0)) : null;
      const to = dateRange.to ? new Date(dateRange.to.setHours(23, 59, 59, 999)) : null;
      if (from && invoiceDate < from) return false;
      if (to && invoiceDate > to) return false;
      return true;
    });
  }, [invoices, dateRange]);
  
  const numSelected = useMemo(() => Object.values(selectedInvoices).filter(Boolean).length, [selectedInvoices]);

  const handleSelectAll = (checked: boolean) => {
    const newSelected: Record<string, boolean> = {};
    if (checked) {
      filteredInvoices.forEach(inv => newSelected[inv.id] = true);
    }
    setSelectedInvoices(newSelected);
  }

  const handleRowSelect = (invoiceId: string, checked: boolean) => {
    setSelectedInvoices(prev => ({...prev, [invoiceId]: checked}));
  }
  
  const handleDownloadSelected = () => {
    toast({
        title: "Download Initiated",
        description: `Downloading ${numSelected} selected invoice(s). (This is a placeholder action)`
    })
  }

  const getStatusVariant = (status: 'Paid' | 'Pending' | 'Overdue') => {
    switch (status) {
      case 'Paid':
        return 'default';
      case 'Pending':
        return 'secondary';
      case 'Overdue':
        return 'destructive';
      default:
        return 'outline';
    }
  };
  
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Recent Bills</h2>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Create Bill
        </Button>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Filter & Download Bills</CardTitle>
            <CardDescription>Select a date range to filter bills and download selected invoices.</CardDescription>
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
                <Button onClick={handleDownloadSelected} disabled={numSelected === 0}>
                    <Download className="mr-2 h-4 w-4" /> Download {numSelected > 0 ? `${numSelected} Selected` : ''}
                </Button>
            </div>
        </CardHeader>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                 <TableHead className="w-[50px]">
                    <Checkbox
                        onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                        checked={numSelected > 0 && numSelected === filteredInvoices.length}
                        indeterminate={numSelected > 0 && numSelected < filteredInvoices.length}
                        aria-label="Select all"
                    />
                </TableHead>
                <TableHead>Bill #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id} data-state={selectedInvoices[invoice.id] && 'selected'}>
                  <TableCell>
                    <Checkbox
                        checked={selectedInvoices[invoice.id] || false}
                        onCheckedChange={(checked) => handleRowSelect(invoice.id, Boolean(checked))}
                        aria-label={`Select invoice ${invoice.id}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{invoice.id}</TableCell>
                  <TableCell>
                    <div>{invoice.customerName}</div>
                    <div className="text-sm text-muted-foreground">{invoice.customerEmail}</div>
                  </TableCell>
                  <TableCell>{format(parseISO(invoice.date), 'dd/MM/yyyy')}</TableCell>
                  <TableCell>{format(parseISO(invoice.dueDate), 'dd/MM/yyyy')}</TableCell>
                  <TableCell className="text-right">PKR {invoice.amount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(invoice.status)}>{invoice.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View</DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
