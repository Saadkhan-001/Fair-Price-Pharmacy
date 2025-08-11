
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  BlurredDialog,
  BlurredDialogContent,
  BlurredDialogDescription,
  BlurredDialogFooter,
  BlurredDialogHeader,
  BlurredDialogTitle,
} from '@/components/ui/blurred-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Terminal } from 'lucide-react';

interface ClearDataDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const CONFIRMATION_TEXT = 'CLEAR';

export function ClearDataDialog({ isOpen, onOpenChange }: ClearDataDialogProps) {
  const [confirmation, setConfirmation] = useState('');
  const { toast } = useToast();
  const { clearOldData } = useAppSettings();

  const handleClearData = () => {
    if (confirmation !== CONFIRMATION_TEXT) {
      toast({
        variant: 'destructive',
        title: 'Confirmation Failed',
        description: `Please type "${CONFIRMATION_TEXT}" to confirm.`,
      });
      return;
    }
    
    try {
      clearOldData();
      toast({
        title: 'Data Cleared',
        description: 'Transactional data older than one week has been removed.',
      });
      handleClose();
    } catch (error) {
      console.error("Failed to clear old data", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred while clearing data.',
      });
    }
  };

  const handleClose = () => {
    setConfirmation('');
    onOpenChange(false);
  }

  return (
    <BlurredDialog open={isOpen} onOpenChange={onOpenChange}>
      <BlurredDialogContent className="sm:max-w-md">
        <BlurredDialogHeader>
          <BlurredDialogTitle>Clear Old Application Data</BlurredDialogTitle>
          <BlurredDialogDescription>
            This action will permanently remove all transactional records older than one week. This includes sales, returns, and other logs.
          </BlurredDialogDescription>
        </BlurredDialogHeader>
        <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Warning!</AlertTitle>
            <AlertDescription>
                This action cannot be undone. It is highly recommended to <span className="font-bold">export a backup</span> before proceeding.
            </AlertDescription>
        </Alert>
        <div className="space-y-2 py-4">
            <Label htmlFor="confirmation-text">
                To confirm, please type "<span className="font-bold text-destructive">{CONFIRMATION_TEXT}</span>" in the box below.
            </Label>
            <Input
              id="confirmation-text"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              className="col-span-3"
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleClearData();
                }
              }}
            />
        </div>
        <BlurredDialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            type="submit"
            onClick={handleClearData}
            disabled={confirmation !== CONFIRMATION_TEXT}
          >
            Clear Data
          </Button>
        </BlurredDialogFooter>
      </BlurredDialogContent>
    </BlurredDialog>
  );
}
