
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

interface AccessKeyDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const ACCESS_KEY = 'FPP-MANAGER-COMP-1';

export function AccessKeyDialog({ isOpen, onOpenChange, onSuccess }: AccessKeyDialogProps) {
  const [key, setKey] = useState('');
  const { toast } = useToast();

  const handleVerify = () => {
    if (key === ACCESS_KEY) {
      onSuccess();
    } else {
      toast({
        variant: 'destructive',
        title: 'Access Denied',
        description: 'The access key you entered is incorrect.',
      });
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
        setKey('');
    }
    onOpenChange(open);
  }

  return (
    <BlurredDialog open={isOpen} onOpenChange={handleOpenChange}>
      <BlurredDialogContent className="sm:max-w-[425px]">
        <BlurredDialogHeader>
          <BlurredDialogTitle>Access Required</BlurredDialogTitle>
          <BlurredDialogDescription>
            You need a manager access key to enter the settings area.
          </BlurredDialogDescription>
        </BlurredDialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="access-key" className="text-right">
              Access Key
            </Label>
            <Input
              id="access-key"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="col-span-3"
              type="password"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleVerify();
                }
              }}
            />
          </div>
        </div>
        <BlurredDialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleVerify}>
            Enter
          </Button>
        </BlurredDialogFooter>
      </BlurredDialogContent>
    </BlurredDialog>
  );
}
