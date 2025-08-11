
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { BlurredDialog, BlurredDialogContent, BlurredDialogHeader, BlurredDialogTitle, BlurredDialogDescription, BlurredDialogFooter } from '@/components/ui/blurred-dialog';
import { useAppSettings } from '@/context/app-settings-context';
import { useToast } from '@/hooks/use-toast';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarIcon, Terminal, Trash2 } from 'lucide-react';
import { format, parseISO, startOfMonth } from 'date-fns';
import { cn } from '@/lib/utils';
import type { DateRange } from 'react-day-picker';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';

interface ExportDataDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const ARCHIVE_CONFIRM_TEXT = 'CLEAR';
const CLEAR_ALL_CONFIRM_TEXT = 'CLEAR ALL DATA';

export function ExportDataDialog({ isOpen, onOpenChange }: ExportDataDialogProps) {
  const { settings, clearDataByRange, clearAllTransactionalData } = useAppSettings();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [activeView, setActiveView] = useState<'main' | 'archive' | 'clearAll'>('main');
  const [confirmation, setConfirmation] = useState('');

  const handleClose = () => {
      onOpenChange(false);
      setTimeout(() => {
        setActiveView('main');
        setConfirmation('');
      }, 300);
  }

  const exportData = (range: DateRange) => {
      const dataToExport = { ...settings };
      const from = new Date(range.from!.setHours(0, 0, 0, 0));
      const to = new Date(range.to!.setHours(23, 59, 59, 999));
      
      const filterByDate = (record: { date?: string; billDate?: string; }) => {
            const recordDateStr = record.date || record.billDate;
            if (!recordDateStr) return false;
            const recordDate = parseISO(recordDateStr);
            return recordDate >= from && recordDate <= to;
      };

      dataToExport.sales = settings.sales.filter(filterByDate);
      dataToExport.returns = settings.returns.filter(filterByDate);
      dataToExport.sehatCardRecords = settings.sehatCardRecords.filter(filterByDate);
      dataToExport.wholesaleRecords = settings.wholesaleRecords.filter(filterByDate);
      dataToExport.distributionRecords = settings.distributionRecords.filter(filterByDate);
      
      const transactionalData = {
          sales: dataToExport.sales,
          returns: dataToExport.returns,
          sehatCardRecords: dataToExport.sehatCardRecords,
          wholesaleRecords: dataToExport.wholesaleRecords,
          distributionRecords: dataToExport.distributionRecords,
      }

      const settingsJson = JSON.stringify(transactionalData, null, 2);
      const blob = new Blob([settingsJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = `backup-${format(from, 'yyyy-MM-dd')}-to-${format(to, 'yyyy-MM-dd')}.json`;
      a.download = `backup-${format(from, 'yyyy-MM-dd')}-to-${format(to, 'yyyy-MM-dd')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  }

  const handleDownloadBackup = () => {
    if (!dateRange?.from || !dateRange?.to) return;
    try {
        exportData(dateRange);
        toast({
            title: 'Backup Successful',
            description: 'A backup of the selected date range has been downloaded.',
        });
        handleClose();
    } catch (error) {
        console.error('Failed to export data:', error);
        toast({
            variant: 'destructive',
            title: 'Export Failed',
            description: 'An error occurred while trying to export your data.',
        });
    }
  }

  const handleArchiveAndClear = () => {
      if (!dateRange?.from || !dateRange?.to) return;
      if (confirmation !== ARCHIVE_CONFIRM_TEXT) {
          toast({ variant: 'destructive', title: 'Confirmation Failed', description: `Please type "${ARCHIVE_CONFIRM_TEXT}" to confirm.` });
          return;
      }
      try {
          exportData(dateRange);
          clearDataByRange(dateRange);
          toast({
              title: 'Archive & Clear Successful',
              description: 'Data for the selected range has been backed up and cleared from the application.',
          });
          handleClose();
      } catch (error) {
          console.error('Failed to archive and clear data:', error);
          toast({
              variant: 'destructive',
              title: 'Operation Failed',
              description: 'An error occurred during the archive and clear process.',
          });
      }
  }

  const handleClearAllData = () => {
    if (confirmation !== CLEAR_ALL_CONFIRM_TEXT) {
        toast({ variant: 'destructive', title: 'Confirmation Failed', description: `Please type "${CLEAR_ALL_CONFIRM_TEXT}" to confirm.` });
        return;
    }
    try {
        clearAllTransactionalData();
        toast({
            title: 'Application Data Cleared',
            description: 'All transactional data has been removed. Your settings are preserved.',
        });
        handleClose();
    } catch (error) {
        console.error('Failed to clear all data:', error);
        toast({
            variant: 'destructive',
            title: 'Operation Failed',
            description: 'An error occurred while trying to clear application data.',
        });
    }
  }


  return (
    <BlurredDialog open={isOpen} onOpenChange={handleClose}>
      <BlurredDialogContent className="sm:max-w-md">
        <BlurredDialogHeader>
          <BlurredDialogTitle>Backup & Archive Data</BlurredDialogTitle>
           <BlurredDialogDescription>
            {activeView === 'main' && 'Download a backup or archive data for a specific date range.'}
            {activeView === 'archive' && 'Archive and clear data within the selected date range.'}
            {activeView === 'clearAll' && 'Permanently clear all transactional data.'}
          </BlurredDialogDescription>
        </BlurredDialogHeader>

        {activeView === 'main' && (
             <div className="py-4 flex flex-col items-center gap-4">
                <Label>Select Date Range</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button id="date" variant={"outline"} className={cn("w-[300px] justify-start text-left font-normal", !dateRange && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (dateRange.to ? (<>{format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}</>) : (format(dateRange.from, "LLL dd, y"))) : (<span>Pick a date range</span>)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar initialFocus mode="range" defaultMonth={dateRange?.from} selected={dateRange} onSelect={setDateRange} numberOfMonths={2} />
                  </PopoverContent>
                </Popover>
            </div>
        )}

        {activeView === 'archive' && (
            <div className="space-y-4 pt-4 border-t">
                <Alert variant="destructive">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>Warning! You are about to clear data.</AlertTitle>
                    <AlertDescription>
                        This will permanently remove records in the selected date range from the application. This action cannot be undone without re-importing a backup file.
                    </AlertDescription>
                </Alert>
                <div className="space-y-2">
                    <Label htmlFor="confirmation-text">
                        To confirm, type "<span className="font-bold">{ARCHIVE_CONFIRM_TEXT}</span>" below.
                    </Label>
                    <Input
                        id="confirmation-text"
                        value={confirmation}
                        onChange={(e) => setConfirmation(e.target.value)}
                        autoComplete="off"
                        onKeyDown={(e) => e.key === 'Enter' && handleArchiveAndClear()}
                    />
                </div>
            </div>
        )}

        {activeView === 'clearAll' && (
             <div className="space-y-4 pt-4 border-t">
                <Alert variant="destructive">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>This is a factory reset for your data!</AlertTitle>
                    <AlertDescription>
                        This will permanently delete ALL transactional and inventory data, including: Sales, Returns, Inventory, Distributions, and all patient records. Your settings and templates will NOT be affected.
                    </AlertDescription>
                </Alert>
                <div className="space-y-2">
                    <Label htmlFor="confirmation-text-all">
                        To confirm, type "<span className="font-bold">{CLEAR_ALL_CONFIRM_TEXT}</span>" below.
                    </Label>
                    <Input
                        id="confirmation-text-all"
                        value={confirmation}
                        onChange={(e) => setConfirmation(e.target.value)}
                        autoComplete="off"
                        onKeyDown={(e) => e.key === 'Enter' && handleClearAllData()}
                    />
                </div>
            </div>
        )}


        {activeView === 'main' && (
            <>
            <Separator />
            <div className="p-4 bg-muted/50 rounded-md">
                 <Button type="button" variant="destructive" className="w-full" onClick={() => setActiveView('clearAll')}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear All App Data...
                </Button>
            </div>
            </>
        )}

        <BlurredDialogFooter className="gap-2 sm:gap-0">
          {activeView === 'main' ? (
            <>
                <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
                <Button type="button" onClick={handleDownloadBackup} disabled={!dateRange?.from || !dateRange?.to}>Download Backup</Button>
                <Button type="button" variant="destructive" onClick={() => setActiveView('archive')}>Archive & Clear...</Button>
            </>
          ) : activeView === 'archive' ? (
             <>
                <Button type="button" variant="outline" onClick={() => setActiveView('main')}>Back</Button>
                <Button type="button" variant="destructive" onClick={handleArchiveAndClear} disabled={confirmation !== ARCHIVE_CONFIRM_TEXT}>Confirm & Clear</Button>
            </>
          ) : (
            <>
                <Button type="button" variant="outline" onClick={() => setActiveView('main')}>Back</Button>
                <Button type="button" variant="destructive" onClick={handleClearAllData} disabled={confirmation !== CLEAR_ALL_CONFIRM_TEXT}>Confirm & Clear All</Button>
            </>
          )}
        </BlurredDialogFooter>
      </BlurredDialogContent>
    </BlurredDialog>
  );
}
