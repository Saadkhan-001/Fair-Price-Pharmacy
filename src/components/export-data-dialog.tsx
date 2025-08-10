
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { BlurredDialog, BlurredDialogContent, BlurredDialogHeader, BlurredDialogTitle, BlurredDialogDescription, BlurredDialogFooter } from '@/components/ui/blurred-dialog';
import { useAppSettings } from '@/context/app-settings-context';
import { useToast } from '@/hooks/use-toast';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import type { DateRange } from 'react-day-picker';

interface ExportDataDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExportDataDialog({ isOpen, onOpenChange }: ExportDataDialogProps) {
  const { settings } = useAppSettings();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(),
  });

  const handleExport = () => {
    try {
      const dataToExport = { ...settings };

      if (dateRange?.from && dateRange?.to) {
        const from = new Date(dateRange.from.setHours(0, 0, 0, 0));
        const to = new Date(dateRange.to.setHours(23, 59, 59, 999));

        dataToExport.sales = settings.sales.filter(record => {
            const recordDate = parseISO(record.date);
            return recordDate >= from && recordDate <= to;
        });
        dataToExport.sehatCardRecords = settings.sehatCardRecords.filter(record => {
            const recordDate = parseISO(record.billDate);
            return recordDate >= from && recordDate <= to;
        });
        dataToExport.wholesaleRecords = settings.wholesaleRecords.filter(record => {
            const recordDate = parseISO(record.date);
            return recordDate >= from && recordDate <= to;
        });
      }

      const settingsJson = JSON.stringify(dataToExport, null, 2);
      const blob = new Blob([settingsJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${settings.orderNumberPrefix}-${format(new Date(), 'yyyy-MM-dd')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: 'Export Successful',
        description: 'All application data has been downloaded.',
      });
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to export data:', error);
      toast({
        variant: 'destructive',
        title: 'Export Failed',
        description: 'An error occurred while trying to export your data.',
      });
    }
  };

  return (
    <BlurredDialog open={isOpen} onOpenChange={onOpenChange}>
      <BlurredDialogContent className="sm:max-w-md">
        <BlurredDialogHeader>
          <BlurredDialogTitle>Export Application Data</BlurredDialogTitle>
          <BlurredDialogDescription>
            Select a date range to filter transactional records. All settings and product data will be included regardless of the date range.
          </BlurredDialogDescription>
        </BlurredDialogHeader>
        <div className="py-4 flex justify-center">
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
        <BlurredDialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleExport} disabled={!dateRange?.from || !dateRange?.to}>
            Download Backup
          </Button>
        </BlurredDialogFooter>
      </BlurredDialogContent>
    </BlurredDialog>
  );
}
