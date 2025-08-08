
'use client';

import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const suppliers = [
  { id: 'SUP-001', name: 'PharmaDistribute Inc.', contact: 'Mr. Ahmed', phone: '+92 301 1112222', lastOrder: '2024-05-15', lastOrderAmount: 150000 },
  { id: 'SUP-002', name: 'MedSupply Co.', contact: 'Ms. Fatima', phone: '+92 333 3334444', lastOrder: '2024-05-20', lastOrderAmount: 275000 },
  { id: 'SUP-003', name: 'HealthLogistics', contact: 'Mr. Khan', phone: '+92 321 5556666', lastOrder: '2024-05-18', lastOrderAmount: 89000 },
];

export default function SuppliersPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Suppliers</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Supplier
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Supplier List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Supplier ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Last Order Date</TableHead>
                <TableHead className="text-right">Last Order Amount (PKR)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">{supplier.id}</TableCell>
                  <TableCell>{supplier.name}</TableCell>
                  <TableCell>{supplier.contact}</TableCell>
                  <TableCell>{supplier.phone}</TableCell>
                  <TableCell>{supplier.lastOrder}</TableCell>
                  <TableCell className="text-right">{supplier.lastOrderAmount.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
