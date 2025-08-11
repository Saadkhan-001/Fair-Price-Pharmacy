
'use client';

import { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function LockScreen() {
  const { activeKey, unlock } = useAuth();
  const [inputKey, setInputKey] = useState('');
  const [error, setError] = useState(false);
  const { toast } = useToast();

  const handleUnlock = () => {
    if (unlock(inputKey)) {
      toast({
        title: `Welcome back, ${activeKey}!`,
        description: 'Session unlocked successfully.',
      });
    } else {
      setError(true);
      setTimeout(() => setError(false), 800);
      toast({
        variant: 'destructive',
        title: 'Unlock Failed',
        description: 'The access key is incorrect.',
      });
      setInputKey('');
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleUnlock();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className={`w-full max-w-sm transition-transform duration-300 ${error ? 'animate-shake' : ''}`}>
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary text-primary-foreground rounded-full p-3 w-fit mb-4">
            <Lock className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl">Session Locked</CardTitle>
          <CardDescription>Enter your access key to continue for {activeKey}.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            type="password"
            placeholder="Your Access Key"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            onKeyDown={handleKeyDown}
            className="text-center"
          />
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleUnlock}>
            Unlock
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
