
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Trash2, CheckCircle, Copy } from 'lucide-react';
import { BillView } from '@/components/bill-view';
import { products } from '@/lib/products';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings, type AppSettings } from '@/context/app-settings-context';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const storeSettingsFormSchema = z.object({
  storeName: z.string().min(2, { message: 'Store name must be at least 2 characters.' }),
  address: z.string().optional(),
  phone: z.string().optional(),
  footerMessage: z.string().optional(),
  logoUrl: z.string().optional(),
  policies: z.string().optional(),
  defaultDiscountPercentage: z.coerce.number().min(0, { message: 'Discount cannot be negative.' }).max(100, { message: 'Discount cannot be over 100.' }).optional(),
  showBarcode: z.boolean().optional(),
  cashiers: z.array(z.string()),
  paymentMethods: z.array(z.string()),
  nextOrderNumber: z.coerce.number().min(1, { message: 'Order number must be at least 1.' }),
  orderNumberPrefix: z.string().optional(),
});

const users = [
  { id: 1, name: 'Admin User', email: 'admin@pharmacy.com', role: 'Admin', lastLogin: '2 hours ago' },
  { id: 2, name: 'Jane Doe', email: 'jane@pharmacy.com', role: 'Pharmacist', lastLogin: '15 minutes ago' },
  { id: 3, name: 'John Smith', email: 'john@pharmacy.com', role: 'Cashier', lastLogin: 'Yesterday' },
];

export default function SettingsPage() {
    const { toast } = useToast();
    const { settings, setSettings, profiles, activeProfileId, switchProfile, addProfile, deleteProfile } = useAppSettings();
    const [newCashier, setNewCashier] = useState('');
    const [newPaymentMethod, setNewPaymentMethod] = useState('');
    const [newProfileName, setNewProfileName] = useState('');

  const form = useForm<z.infer<typeof storeSettingsFormSchema>>({
    resolver: zodResolver(storeSettingsFormSchema),
    defaultValues: settings,
    mode: 'onChange',
  });

  useEffect(() => {
    form.reset(settings);
  }, [settings, form]);

  const formValues = form.watch();
  
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              form.setValue('logoUrl', reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const clearLogo = () => {
    form.setValue('logoUrl', '');
  }

  function onSubmit(values: z.infer<typeof storeSettingsFormSchema>) {
    setSettings(values as any);
    toast({
      title: 'Settings Saved',
      description: 'Your store settings have been updated.',
    });
  }

  const handleAddCashier = () => {
    if (newCashier.trim() !== '') {
      const updatedCashiers = [...form.getValues('cashiers'), newCashier.trim()];
      form.setValue('cashiers', updatedCashiers);
      setNewCashier('');
    }
  };

  const handleRemoveCashier = (index: number) => {
    const updatedCashiers = form.getValues('cashiers').filter((_, i) => i !== index);
    form.setValue('cashiers', updatedCashiers);
  };
  
  const handleAddPaymentMethod = () => {
    if (newPaymentMethod.trim() !== '') {
      const updatedMethods = [...form.getValues('paymentMethods'), newPaymentMethod.trim()];
      form.setValue('paymentMethods', updatedMethods);
      setNewPaymentMethod('');
    }
  };

  const handleRemovePaymentMethod = (index: number) => {
    const updatedMethods = form.getValues('paymentMethods').filter((_, i) => i !== index);
    form.setValue('paymentMethods', updatedMethods);
  };
  
  const mockOrder = products.slice(0, 2).map((p, i) => ({ ...p, quantity: i + 1 }));
  const mockSubtotal = mockOrder.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const mockDiscountPercentage = formValues.defaultDiscountPercentage || 0;
  const mockDiscount = (mockSubtotal * mockDiscountPercentage) / 100;
  const mockTotal = mockSubtotal - mockDiscount;
  const mockOrderId = `${formValues.orderNumberPrefix || 'FPP'}-${formValues.nextOrderNumber || 'PREVIEW'}`;

  const handleAddProfile = (duplicate = false) => {
    if (newProfileName.trim() === '') {
      toast({ title: 'Profile name cannot be empty.', variant: 'destructive' });
      return;
    }
    const newProfile: AppSettings = {
      ...(duplicate ? settings : ({} as AppSettings)),
      id: newProfileName.trim().toLowerCase().replace(/\s+/g, '-'),
      name: newProfileName.trim(),
      ...(duplicate ? {} : {storeName: newProfileName.trim(), cashiers: [], paymentMethods: []})
    };
    addProfile(newProfile);
    setNewProfileName('');
    toast({ title: `Profile "${newProfile.name}" created.`});
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      </div>
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Tabs defaultValue="store" className="space-y-4">
            <div className="flex justify-between items-center">
              <TabsList>
                <TabsTrigger value="store">Store</TabsTrigger>
                <TabsTrigger value="profiles">Profiles</TabsTrigger>
                <TabsTrigger value="cashiers">Cashiers</TabsTrigger>
                <TabsTrigger value="paymentMethods">Payment Methods</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
              </TabsList>
              <Button type="submit">Save Changes</Button>
            </div>
            <TabsContent value="store" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                  <CardContent className="p-6 space-y-8">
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
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <Input placeholder="123 Main St, City" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 123-4567" {...field} />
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
                          <FormLabel>App Logo</FormLabel>
                          <div className="flex items-center gap-4">
                            <FormControl>
                                <Input id="logo-upload" type="file" className="hidden" onChange={handleLogoChange} accept="image/*" />
                            </FormControl>
                            <Button asChild variant="outline">
                                <label htmlFor="logo-upload">Choose File</label>
                            </Button>
                            {field.value && (
                                <Button variant="ghost" size="icon" onClick={clearLogo} className="text-muted-foreground hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            )}
                            </div>
                           <FormDescription>
                           {field.value ? 'Logo selected. Click trash to remove.' : 'No logo selected.'}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="orderNumberPrefix"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Order Number Prefix</FormLabel>
                                <FormControl>
                                    <Input placeholder="FPP" {...field} />
                                </FormControl>
                                <FormDescription>
                                    A prefix for your order numbers.
                                </FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                        control={form.control}
                        name="nextOrderNumber"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Next Order Number</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="1" {...field} />
                            </FormControl>
                            <FormDescription>
                                The next order will use this number. It will increment automatically.
                            </FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    </div>
                    <FormField
                      control={form.control}
                      name="defaultDiscountPercentage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Default Discount (%)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} />
                          </FormControl>
                           <FormDescription>
                            This will be the default discount percentage applied to new orders.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="policies"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Policies</FormLabel>
                          <FormControl>
                            <Textarea placeholder="e.g., No returns on refrigerated items..." {...field} />
                          </FormControl>
                          <FormDescription>
                            This will be printed on the bill. Each new line will be a new policy.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="footerMessage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bill Footer Message</FormLabel>
                          <FormControl>
                            <Input placeholder="Thank you for your visit!" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="showBarcode"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Show Barcode on Bill</FormLabel>
                            <FormDescription>
                              Display a barcode with the order ID on the printed bill.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
                <Card className="lg:col-span-3">
                   <CardContent className="p-6 flex flex-col items-center justify-center gap-4">
                    <h3 className="text-lg font-semibold text-center">Bill Preview</h3>
                    <div className="w-full max-w-sm mx-auto bg-card-foreground/5 p-4 rounded-lg">
                        <BillView
                            order={mockOrder}
                            total={mockTotal}
                            discount={mockDiscount}
                            storeSettings={formValues as any}
                            orderId={mockOrderId}
                            cashierName={formValues.cashiers?.[0] || 'Admin'}
                            paymentMethod={formValues.paymentMethods?.[0] || 'Cash'}
                        />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

             <TabsContent value="profiles">
                <Card>
                    <CardHeader>
                        <CardTitle>Manage Settings Profiles</CardTitle>
                        <CardDescription>
                            Create and manage different settings profiles for various scenarios, like Sehat Card patients. The active profile's settings will be used across the app.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4 p-4 border rounded-lg">
                            <Label htmlFor="new-profile-name" className="font-semibold">Create New Profile</Label>
                            <div className="flex gap-2 mt-2">
                                <Input 
                                    id="new-profile-name"
                                    value={newProfileName} 
                                    onChange={(e) => setNewProfileName(e.target.value)} 
                                    placeholder="Enter new profile name" 
                                />
                                <Button onClick={() => handleAddProfile(false)}><PlusCircle className="mr-2" /> Create</Button>
                                <Button onClick={() => handleAddProfile(true)} variant="outline"><Copy className="mr-2" /> Duplicate Current</Button>
                            </div>
                        </div>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Profile Name</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {profiles.map((profile) => (
                                    <TableRow key={profile.id}>
                                        <TableCell className="font-medium">{profile.name}</TableCell>
                                        <TableCell>
                                            {profile.id === activeProfileId ? (
                                                <Badge>
                                                    <CheckCircle className="mr-2 h-4 w-4" />
                                                    Active
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary">Inactive</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {profile.id !== activeProfileId && (
                                                <>
                                                    <Button variant="outline" size="sm" onClick={() => switchProfile(profile.id)} className="mr-2">
                                                        Activate
                                                    </Button>
                                                     <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteProfile(profile.id)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>
            
            <TabsContent value="cashiers">
              <Card>
                <CardHeader>
                  <CardTitle>Manage Cashiers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-4">
                    <Input value={newCashier} onChange={(e) => setNewCashier(e.target.value)} placeholder="New cashier name" />
                    <Button onClick={handleAddCashier}>Add</Button>
                  </div>
                  <ul className="space-y-2">
                    {form.watch('cashiers').map((cashier, index) => (
                      <li key={index} className="flex justify-between items-center p-2 border rounded-md">
                        <span>{cashier}</span>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveCashier(index)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="paymentMethods">
              <Card>
                <CardHeader>
                  <CardTitle>Manage Payment Methods</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-4">
                    <Input value={newPaymentMethod} onChange={(e) => setNewPaymentMethod(e.target.value)} placeholder="New payment method" />
                    <Button onClick={handleAddPaymentMethod}>Add</Button>
                  </div>
                  <ul className="space-y-2">
                    {form.watch('paymentMethods').map((method, index) => (
                      <li key={index} className="flex justify-between items-center p-2 border rounded-md">
                        <span>{method}</span>
                        <Button variant="ghost" size="icon" onClick={() => handleRemovePaymentMethod(index)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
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
        </form>
      </Form>
    </div>
  );
}

    