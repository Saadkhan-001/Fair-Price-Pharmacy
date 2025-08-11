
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
  // This component is no longer used and can be deleted. I'm leaving the file but clearing its content.
  // The logic has been moved to ExportDataDialog.tsx

  return null;
}
