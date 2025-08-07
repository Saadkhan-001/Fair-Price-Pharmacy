
'use client';

import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/context/app-settings-context';
import { invoices } from '@/lib/invoices';
import { differenceInDays, parseISO } from 'date-fns';

const soldProducts = [
    { id: 'prod_001', name: 'Panadol', quantitySold: 25, price: 90.0, costPrice: 70.0 },
    { id: 'prod_002', name: 'Disprin', quantitySold: 40, price: 60.0, costPrice: 45.0 },
    { id: 'prod_004', name: 'Arinac', quantitySold: 15, price: 150.0, costPrice: 120.0 },
    { id: 'prod_007', name: 'Hand Sanitizer', quantitySold: 30, price: 250.0, costPrice: 180.0 },
];

const dues = invoices.filter(inv => inv.status !== 'Paid');

export default function RecordsPage() {
    const { settings, isLoaded } = useAppSettings();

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
  
  const getExpiryStatus = (expiryDate: string) => {
    const daysUntilExpiry = differenceInDays(parseISO(expiryDate), new Date());
    if (daysUntilExpiry < 0) return { variant: 'destructive', text: `Expired` };
    if (daysUntilExpiry <= 30) return { variant: 'destructive', text: `Expires in ${daysUntilExpiry}d` };
    if (daysUntilExpiry <= 90) return { variant: 'secondary', text: `Expires in ${daysUntilExpiry}d` };
    return { variant: 'default', text: `In ${Math.floor(daysUntilExpiry / 30)} months` };
  };

  const totalProfit = soldProducts.reduce((acc, product) => {
      const profitPerUnit = product.price - product.costPrice;
      return acc + (profitPerUnit * product.quantitySold);
  }, 0);

  if (!isLoaded) {
    return <div>Loading records...</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Records</h1>
      </div>
      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 h-auto">
          <TabsTrigger value="summary">Daily Summary</TabsTrigger>
          <TabsTrigger value="sales">Sales Report</TabsTrigger>
          <TabsTrigger value="dues">Dues Report</TabsTrigger>
          <TabsTrigger value="stock">Stock Report</TabsTrigger>
          <TabsTrigger value="expiry">Expiry Report</TabsTrigger>
          <TabsTrigger value="profit">Profit Report</TabsTrigger>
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
        <TabsContent value="stock">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Stock Report</CardTitle>
               <Button>
                <Download className="mr-2 h-4 w-4" /> Download Stock Report
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {settings.inventory.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-right">{product.stock}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="expiry">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Expiry Report</CardTitle>
               <Button>
                <Download className="mr-2 h-4 w-4" /> Download Expiry Report
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Batch #</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {settings.inventory.sort((a,b) => differenceInDays(parseISO(a.expiryDate), parseISO(b.expiryDate))).map((product) => {
                    const expiryStatus = getExpiryStatus(product.expiryDate);
                    return (
                        <TableRow key={product.id}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.batchNumber}</TableCell>
                            <TableCell>{new Date(product.expiryDate).toLocaleDateString()}</TableCell>
                            <TableCell><Badge variant={expiryStatus.variant}>{expiryStatus.text}</Badge></TableCell>
                        </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="profit">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Profit Report</CardTitle>
                <p className="text-muted-foreground text-sm mt-1">Based on today's sales.</p>
              </div>
               <Button>
                <Download className="mr-2 h-4 w-4" /> Download Profit Report
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-center">Qty Sold</TableHead>
                    <TableHead className="text-right">Sale Price</TableHead>
                    <TableHead className="text-right">Cost Price</TableHead>
                    <TableHead className="text-right">Profit per Unit</TableHead>
                    <TableHead className="text-right">Total Profit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {soldProducts.map((product) => {
                    const profitPerUnit = product.price - product.costPrice;
                    const totalProfit = profitPerUnit * product.quantitySold;
                    return (
                        <TableRow key={product.id}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell className="text-center">{product.quantitySold}</TableCell>
                            <TableCell className="text-right">PKR {product.price.toFixed(2)}</TableCell>
                            <TableCell className="text-right">PKR {product.costPrice.toFixed(2)}</TableCell>
                            <TableCell className="text-right">PKR {profitPerUnit.toFixed(2)}</TableCell>
                            <TableCell className="text-right font-bold">PKR {totalProfit.toFixed(2)}</TableCell>
                        </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
               <div className="text-right font-bold text-lg mt-4 pr-4">
                    Total Estimated Profit: PKR {totalProfit.toFixed(2)}
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
