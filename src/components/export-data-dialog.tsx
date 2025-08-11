
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { BlurredDialog, BlurredDialogContent, BlurredDialogHeader, BlurredDialogTitle, BlurredDialogDescription, BlurredDialogFooter } from '@/components/ui/blurred-dialog';
import { useAppSettings } from '@/context/app-settings-context';
import { useToast } from '@/hooks/use-toast';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarIcon, Terminal } from 'lucide-react';
import { format, parseISO, startOfMonth } from 'date-fns';
import { cn } from '@/lib/utils';
import type { DateRange } from 'react-day-picker';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface ExportDataDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const CONFIRMATION_TEXT = 'CLEAR';

export function ExportDataDialog({ isOpen, onOpenChange }: ExportDataDialogProps) {
  const { settings, clearDataByRange } = useAppSettings();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [isClearing, setIsClearing] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const handleClose = () => {
      onOpenChange(false);
      setTimeout(() => {
        setIsClearing(false);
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
      
      // We only export transactional data, not inventory or settings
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
      a.href = url;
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
      if (confirmation !== CONFIRMATION_TEXT) {
          toast({ variant: 'destructive', title: 'Confirmation Failed', description: `Please type "${CONFIRMATION_TEXT}" to confirm.` });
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


  return (
    <BlurredDialog open={isOpen} onOpenChange={onOpenChange}>
      <BlurredDialogContent className="sm:max-w-md">
        <BlurredDialogHeader>
          <BlurredDialogTitle>Backup & Archive Data</BlurredDialogTitle>
          <BlurredDialogDescription>
            Download a backup of transactional data or archive it by clearing it from the app after download.
          </BlurredDialogDescription>
        </BlurredDialogHeader>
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

        {isClearing && (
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
                        To confirm, type "<span className="font-bold">{CONFIRMATION_TEXT}</span>" below.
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

        <BlurredDialogFooter className="gap-2 sm:gap-0">
          {!isClearing ? (
            <>
                <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
                <Button type="button" onClick={handleDownloadBackup} disabled={!dateRange?.from || !dateRange?.to}>Download Backup</Button>
                <Button type="button" variant="destructive" onClick={() => setIsClearing(true)}>Archive & Clear...</Button>
            </>
          ) : (
             <>
                <Button type="button" variant="outline" onClick={() => setIsClearing(false)}>Back</Button>
                <Button type="button" variant="destructive" onClick={handleArchiveAndClear} disabled={confirmation !== CONFIRMATION_TEXT}>Confirm & Clear</Button>
            </>
          )}
        </BlurredDialogFooter>
      </BlurredDialogContent>
    </BlurredDialog>
  );
}
