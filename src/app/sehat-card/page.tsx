
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Printer, Search, Eye, Trash2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import type { SehatCardRecord } from '@/context/app-settings-context';
import { SehatCardBill } from '@/components/sehat-card-bill';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';

export default function SehatCardPage() {
  const { settings, setSettings } = useAppSettings();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [recordToView, setRecordToView] = useState<SehatCardRecord | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const filteredRecords = useMemo(() => {
    let records = settings.sehatCardRecords;

    if (searchTerm) {
        records = records.filter(record =>
            record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            record.cnicNumber.includes(searchTerm) ||
            record.billNumber.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    return records.sort((a,b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime());

  }, [settings.sehatCardRecords, searchTerm]);

  const handleDeleteRecord = (billNumber: string) => {
    const newRecords = settings.sehatCardRecords.filter(r => r.billNumber !== billNumber);
    setSettings({ sehatCardRecords: newRecords });
    toast({
      title: "Record Deleted",
      description: `Sehat Card record ${billNumber} has been successfully deleted.`,
    });
  }
  
  const findRecordByBillNumber = (billNumber: string) => {
    return settings.sehatCardRecords.find(r => r.billNumber === billNumber);
  }

  const handlePrint = () => {
    const printContentEl = document.getElementById('bill-to-print-dialog');
    if (printContentEl) {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write('<html><head><title>Print Bill</title>');
            // Copy styles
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
            printWindow.document.write('<style>@media print{body{-webkit-print-color-adjust: exact; print-color-adjust: exact;}} .no-print{display:none !important;}</style>');
            printWindow.document.write('</head><body>');
            printWindow.document.write(printContentEl.innerHTML);
            printWindow.document.write('</body></html>');
            printWindow.document.close();

            const doPrint = () => {
                printWindow.focus();
                printWindow.print();
                printWindow.close();
            };

            // Use onload for external stylesheets, with a timeout fallback
            const links = printWindow.document.head.getElementsByTagName('link');
            if (links.length === 0) {
                doPrint();
            } else {
                let stylesLoaded = 0;
                Array.from(links).forEach(link => {
                    link.onload = () => {
                        stylesLoaded++;
                        if (stylesLoaded === links.length) {
                            doPrint();
                        }
                    };
                    link.onerror = () => {
                        stylesLoaded++;
                        if (stylesLoaded === links.length) {
                            doPrint();
                        }
                    };
                });
                setTimeout(() => {
                    if (!printWindow.closed) {
                        doPrint();
                    }
                }, 1000); // 1 second fallback
            }
        }
    }
  };
  
  const handleView = (billNumber: string) => {
    const record = findRecordByBillNumber(billNumber);
    if(record) {
        setRecordToView(record);
    }
  }

  const toggleRow = (billNumber: string) => {
    setExpandedRows(prev => ({ ...prev, [billNumber]: !prev[billNumber] }));
  };
  
  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Sehat Card Records</h2>
        </div>

        <Card>
           <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Patient Bills</CardTitle>
              <CardDescription>A complete log of all bills processed under the Sehat Card program.</CardDescription>
            </div>
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, CNIC, or bill number..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[40px]"></TableHead>
                        <TableHead>Patient Name</TableHead>
                        <TableHead>Phone Number</TableHead>
                        <TableHead>CNIC</TableHead>
                        <TableHead>Bill #</TableHead>
                        <TableHead>Bill Amount</TableHead>
                        <TableHead>Bill Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredRecords.length > 0 ? (
                        filteredRecords.map(record => (
                            <React.Fragment key={record.billNumber}>
                                <TableRow data-state={expandedRows[record.billNumber] ? 'open' : 'closed'}>
                                    <TableCell>
                                        <Button variant="ghost" size="icon" onClick={() => toggleRow(record.billNumber)}>
                                            <ChevronDown className={`h-4 w-4 transition-transform ${expandedRows[record.billNumber] ? 'rotate-180' : ''}`} />
                                        </Button>
                                    </TableCell>
                                    <TableCell className="font-medium">{record.name}</TableCell>
                                    <TableCell>{record.phoneNumber}</TableCell>
                                    <TableCell>{record.cnicNumber}</TableCell>
                                    <TableCell><Badge variant="secondary">{record.billNumber}</Badge></TableCell>
                                    <TableCell>PKR {record.billAmount.toFixed(2)}</TableCell>
                                    <TableCell>{format(parseISO(record.billDate), 'dd/MM/yyyy')}</TableCell>
                                    <TableCell className="text-right">
                                      <Button variant="ghost" size="icon" onClick={() => handleView(record.billNumber)}>
                                          <Eye className="h-4 w-4" />
                                      </Button>
                                      <AlertDialog>
                                          <AlertDialogTrigger asChild>
                                              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                                  <Trash2 className="h-4 w-4" />
                                              </Button>
                                          </AlertDialogTrigger>
                                          <AlertDialogContent>
                                          <AlertDialogHeader>
                                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                              <AlertDialogDescription>This will permanently delete the bill {record.billNumber}.</AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                                              <AlertDialogAction onClick={() => handleDeleteRecord(record.billNumber)}>Delete</AlertDialogAction>
                                          </AlertDialogFooter>
                                          </AlertDialogContent>
                                      </AlertDialog>
                                    </TableCell>
                                </TableRow>
                                {expandedRows[record.billNumber] && (
                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                        <TableCell colSpan={8} className="p-0">
                                            <div className="p-4">
                                                <h4 className="font-semibold mb-2">Medicines for Bill #{record.billNumber}</h4>
                                                <div className="flex justify-between font-medium border-b pb-1 mb-1 text-sm">
                                                    <span>Medicine Name</span>
                                                    <span>Price</span>
                                                </div>
                                                {record.medicines && record.medicines.length > 0 ? (
                                                    record.medicines.map((med, index) => (
                                                        <div key={index} className="flex justify-between py-1 text-sm">
                                                            <span>{med.name}</span>
                                                            <span>PKR {med.price.toFixed(2)}</span>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="text-center text-sm text-muted-foreground py-2">No medicines recorded for this bill.</div>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                           </React.Fragment>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={8} className="text-center p-8 text-muted-foreground">
                                No records found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      
      {/* View Dialog */}
      <Dialog open={!!recordToView} onOpenChange={(open) => !open && setRecordToView(null)}>
        <DialogContent className="max-w-3xl">
            <DialogHeader className="flex-row justify-between items-center">
                <DialogTitle>Bill Preview</DialogTitle>
                {recordToView && (
                    <Button variant="outline" onClick={handlePrint}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print
                    </Button>
                )}
            </DialogHeader>
            <div id="bill-to-print-dialog" className="max-h-[70vh] overflow-y-auto p-1">
                 {recordToView && <SehatCardBill record={recordToView} />}
            </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
