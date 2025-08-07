
'use client';

import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { products } from '@/lib/products';
import { invoices } from '@/lib/invoices';

const soldProducts = products.slice(0, 8).map(p => ({
  ...p,
  quantitySold: Math.floor(Math.random() * 20) + 1,
}));

const dues = invoices.filter(inv => inv.status !== 'Paid');

export default function RecordsPage() {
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
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Records</h1>
      </div>
      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList>
          <TabsTrigger value="summary">Daily Summary</TabsTrigger>
          <TabsTrigger value="sales">Sales Report</TabsTrigger>
          <TabsTrigger value="dues">Dues Report</TabsTrigger>
        </TabsList>
        <TabsContent value="summary" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Starting Balance</CardTitle>
                <span className="text-sm text-muted-foreground">PKR</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">50,000</div>
                <p className="text-xs text-muted-foreground">As of today, 9:00 AM</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                <span className="text-sm text-muted-foreground">PKR</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">125,500</div>
                <p className="text-xs text-muted-foreground">Gross sales today</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Dues</CardTitle>
                 <span className="text-sm text-muted-foreground">PKR</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">32,800</div>
                <p className="text-xs text-muted-foreground">Outstanding payments</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Closing Balance</CardTitle>
                <span className="text-sm text-muted-foreground">PKR</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">142,700</div>
                 <p className="text-xs text-muted-foreground">Cash in hand (Estimated)</p>
              </CardContent>
            </Card>
          </div>
          <div className="flex justify-end">
            <Button>
              <Download className="mr-2 h-4 w-4" /> Download Summary
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="sales">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Products Sold Today</CardTitle>
               <Button>
                <Download className="mr-2 h-4 w-4" /> Download Sales Report
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-center">Quantity Sold</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Total Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {soldProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-center">{product.quantitySold}</TableCell>
                      <TableCell className="text-right">PKR {product.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right">PKR {(product.price * product.quantitySold).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="dues">
           <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Outstanding Dues</CardTitle>
               <Button>
                <Download className="mr-2 h-4 w-4" /> Download Dues Report
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount Due</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dues.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.id}</TableCell>
                      <TableCell>{invoice.customerName}</TableCell>
                      <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                       <TableCell>
                        <Badge variant={getStatusVariant(invoice.status)}>{invoice.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">PKR {invoice.amount.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
