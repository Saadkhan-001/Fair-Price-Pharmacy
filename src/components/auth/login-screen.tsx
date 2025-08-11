
'use client';

import { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { KeyRound } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppSettings } from '@/context/app-settings-context';
import Image from 'next/image';

export function LoginScreen() {
  const [key, setKey] = useState('');
  const { login } = useAuth();
  const { toast } = useToast();
  const { settings } = useAppSettings();
  const [error, setError] = useState(false);

  const handleLogin = () => {
    if (login(key)) {
      toast({
        title: 'Login Successful',
        description: `Welcome! You are logged in as ${key}.`,
      });
    } else {
      setError(true);
      setTimeout(() => setError(false), 800); // Reset animation class
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'The access key you entered is incorrect.',
      });
      setKey('');
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <Card className={`w-full max-w-sm transition-transform duration-300 ${error ? 'animate-shake' : ''}`}>
        <CardHeader className="text-center">
            {settings.general.logoUrl ? (
                <Image src={settings.general.logoUrl} alt="Logo" width={80} height={80} className="mx-auto mb-4 rounded-full" />
            ): (
                 <div className="mx-auto bg-primary text-primary-foreground rounded-full p-3 w-fit mb-4">
                    <KeyRound className="h-8 w-8" />
                </div>
            )}
          <CardTitle className="text-2xl">{settings.general.storeName}</CardTitle>
          <CardDescription>Please enter your access key to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            type="password"
            placeholder="Access Key"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            onKeyDown={handleKeyDown}
            className="text-center"
          />
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin}>
            Login
          </Button>
        </CardFooter>
      </Card>
      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
          20%, 40%, 60%, 80% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
