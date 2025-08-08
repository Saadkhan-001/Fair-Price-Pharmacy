
'use client';

import { useState, useEffect } from 'react';
import { differenceInDays, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useAppSettings } from '@/context/app-settings-context';
import { generateLoadsheet, type GenerateLoadsheetOutput } from '@/ai/flows/generate-loadsheet-flow';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Lightbulb, ListChecks, FileText } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface LoadsheetDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const LoadingSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-4 w-3/4" />
        <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
        </div>
    </div>
);

export function LoadsheetDialog({ isOpen, onOpenChange }: LoadsheetDialogProps) {
  const { settings } = useAppSettings();
  const [loadsheetData, setLoadsheetData] = useState<GenerateLoadsheetOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateLoadsheet = async () => {
    setIsLoading(true);
    setError(null);
    setLoadsheetData(null);

    const productsForAnalysis = settings.inventory.filter(p => {
        const isLowStock = p.stock <= 5;
        const isExpiringSoon = p.expiryDate ? differenceInDays(parseISO(p.expiryDate), new Date()) <= 30 : false;
        return isLowStock || isExpiringSoon;
    });

    if (productsForAnalysis.length === 0) {
        setError("No products are currently low in stock or expiring soon. Everything looks good!");
        setIsLoading(false);
        return;
    }

    try {
      const result = await generateLoadsheet(productsForAnalysis.map(p => ({
          id: p.id,
          name: p.name,
          stock: p.stock,
          expiryDate: p.expiryDate,
      })));
      setLoadsheetData(result);
    } catch (e) {
      console.error(e);
      setError('Failed to generate the loadsheet. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      handleGenerateLoadsheet();
    } else {
      // Reset state when dialog is closed
      setLoadsheetData(null);
      setIsLoading(false);
      setError(null);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-6 w-6" />
            AI-Powered Daily Loadsheet
          </DialogTitle>
          <DialogDescription>
            An intelligent summary of inventory items needing your attention.
          </DialogDescription>
        </DialogHeader>
        
        <div className="my-4 space-y-4">
            {isLoading && <LoadingSkeleton />}
            {error && <Alert variant="destructive"><AlertTitle>Heads up!</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
            
            {loadsheetData && (
                 <div className="space-y-4">
                    <Alert>
                        <Lightbulb className="h-4 w-4" />
                        <AlertTitle>Summary</AlertTitle>
                        <AlertDescription>{loadsheetData.summary}</AlertDescription>
                    </Alert>

                     <div>
                        <h3 className="font-semibold mb-2 flex items-center gap-2"><ListChecks /> Critical Items</h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground bg-muted p-3 rounded-md">
                            {loadsheetData.criticalItems.map((item, index) => (
                                <li key={index}>{item}</li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-2 flex items-center gap-2"><Lightbulb /> Recommendations</h3>
                         <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground bg-muted p-3 rounded-md">
                            {loadsheetData.recommendations.map((item, index) => (
                                <li key={index}>{item}</li>
                            ))}
                        </ul>
                    </div>
                 </div>
            )}
        </div>

        <DialogFooter className="sm:justify-start gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Close
            </Button>
           <Button type="button" onClick={handleGenerateLoadsheet} disabled={isLoading}>
            {isLoading ? 'Regenerating...' : 'Regenerate'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
