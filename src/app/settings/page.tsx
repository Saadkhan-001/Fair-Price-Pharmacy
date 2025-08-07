'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { ReceiptPreview } from '@/components/receipt-preview';
import { products } from '@/lib/products';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

const receiptFormSchema = z.object({
  storeName: z.string().min(2, { message: 'Store name must be at least 2 characters.' }),
  footerMessage: z.string().optional(),
  logoUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
});

const users = [
  { id: 1, name: 'Admin User', email: 'admin@pharmacy.com', role: 'Admin', lastLogin: '2 hours ago' },
  { id: 2, name: 'Jane Doe', email: 'jane@pharmacy.com', role: 'Pharmacist', lastLogin: '15 minutes ago' },
  { id: 3, name: 'John Smith', email: 'john@pharmacy.com', role: 'Cashier', lastLogin: 'Yesterday' },
];

export default function SettingsPage() {
    const { toast } = useToast();
    const [receiptSettings, setReceiptSettings] = useState({
        storeName: 'Fair Price Pharmacy',
        footerMessage: 'Thank you for your visit!',
    });

  const form = useForm<z.infer<typeof receiptFormSchema>>({
    resolver: zodResolver(receiptFormSchema),
    defaultValues: {
      storeName: receiptSettings.storeName,
      footerMessage: receiptSettings.footerMessage,
      logoUrl: '',
    },
    mode: 'onChange',
  });

  const formValues = form.watch();

  function onSubmit(values: z.infer<typeof receiptFormSchema>) {
    setReceiptSettings({
        storeName: values.storeName,
        footerMessage: values.footerMessage || '',
    });
    toast({
      title: 'Settings Saved',
      description: 'Your receipt settings have been updated.',
    });
  }
  
  const mockOrder = products.slice(0, 2).map((p, i) => ({ ...p, quantity: i + 1 }));
  const mockTotal = mockOrder.reduce((acc, item) => acc + item.price * item.quantity, 0) * 1.08;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      </div>
      <Tabs defaultValue="receipt" className="space-y-4">
        <TabsList>
          <TabsTrigger value="receipt">Receipt Customization</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
        </TabsList>
        <TabsContent value="receipt" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="lg:col-span-4">
              <CardContent className="p-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <FormField
                      control={form.control}
                      name="storeName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Store Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Your Pharmacy Name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="logoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Logo URL (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="https://your-logo.com/image.png" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="footerMessage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Receipt Footer Message</FormLabel>
                          <FormControl>
                            <Input placeholder="Thank you for your visit!" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit">Save Changes</Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
            <Card className="lg:col-span-3">
              <CardContent className="p-6 flex items-center justify-center">
                <div className="w-full max-w-sm mx-auto bg-card-foreground/5 p-4 rounded-lg">
                    <ReceiptPreview
                        order={mockOrder}
                        total={mockTotal}
                        storeName={formValues.storeName || 'Fair Price Pharmacy'}
                        footerMessage={formValues.footerMessage || 'Thank you!'}
                    />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Users</h2>
                    <Button><PlusCircle className="mr-2 h-4 w-4" /> Add User</Button>
                </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'Admin' ? 'default' : 'secondary'}>{user.role}</Badge>
                      </TableCell>
                      <TableCell>{user.lastLogin}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Edit</DropdownMenuItem>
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
