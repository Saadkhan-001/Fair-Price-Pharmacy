
'use client';

import { Printer, Download, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { sehatCardRecords } from '@/lib/sehat-card-records';
import { Badge } from '@/components/ui/badge';

export default function SehatCardPage() {

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Sehat Card Records</CardTitle>
                <CardDescription>A log of all transactions processed via Sehat Card.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" /> Export
                </Button>
                <Button>
                    <Printer className="mr-2 h-4 w-4" /> Print Report
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            <div className="flex items-center gap-4 mb-4">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by name, CNIC, or bill number..." className="pl-8" />
                </div>
            </div>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead className="w-[50px]">S.No</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>CNIC Number</TableHead>
                    <TableHead>Block</TableHead>
                    <TableHead>Sehat Card #</TableHead>
                    <TableHead>Bill #</TableHead>
                    <TableHead className="text-right">Bill Amount</TableHead>
                    <TableHead>Bill Date</TableHead>
                    <TableHead>Manager Sign</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {sehatCardRecords.map((record, index) => (
                    <TableRow key={record.billNumber}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{record.name}</TableCell>
                        <TableCell>{record.phoneNumber}</TableCell>
                        <TableCell>{record.cnicNumber}</TableCell>
                        <TableCell>{record.block}</TableCell>
                        <TableCell>{record.sehatCardNumber}</TableCell>
                        <TableCell><Badge variant="secondary">{record.billNumber}</Badge></TableCell>
                        <TableCell className="text-right">PKR {record.billAmount.toFixed(2)}</TableCell>
                        <TableCell>{new Date(record.billDate).toLocaleDateString()}</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
