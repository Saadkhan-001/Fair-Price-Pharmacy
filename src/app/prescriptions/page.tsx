
'use client';

import { PlusCircle, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const prescriptions = [
    { id: 'RX-001', customer: 'Alice Johnson', doctor: 'Dr. Smith', date: '2024-05-20', status: 'Filled' },
    { id: 'RX-002', customer: 'Bob Williams', doctor: 'Dr. Jones', date: '2024-05-22', status: 'Pending' },
    { id: 'RX-003', customer: 'Charlie Brown', doctor: 'Dr. Smith', date: '2024-05-23', status: 'On Hold' },
    { id: 'RX-004', customer: 'Diana Prince', doctor: 'Dr. Eve', date: '2024-05-25', status: 'Filled' },
];

export default function PrescriptionsPage() {
    
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Filled':
        return 'default';
      case 'Pending':
        return 'secondary';
      case 'On Hold':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Manage Prescriptions</h2>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Prescription
        </Button>
      </div>
        <Card>
            <CardHeader>
               <CardTitle>Prescription Log</CardTitle>
                <CardDescription>Search and manage all incoming prescriptions.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4 mb-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search by patient, doctor or Rx number..." className="pl-8" />
                    </div>
                    <Button><Search className="mr-2 h-4 w-4" /> Search</Button>
                </div>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Rx Number</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Doctor</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {prescriptions.map((rx) => (
                        <TableRow key={rx.id}>
                        <TableCell className="font-medium">{rx.id}</TableCell>
                        <TableCell>{rx.customer}</TableCell>
                        <TableCell>{rx.doctor}</TableCell>
                        <TableCell>{rx.date}</TableCell>
                        <TableCell>
                            <Badge variant={getStatusVariant(rx.status)}>{rx.status}</Badge>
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
