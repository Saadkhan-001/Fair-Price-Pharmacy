
'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const Barcode = dynamic(() => import('react-barcode'), { ssr: false });

interface BarcodeComponentProps {
  value: string;
  height?: number;
  displayValue?: boolean;
}

export function BarcodeComponent({ value, height = 50, displayValue = false }: BarcodeComponentProps) {
  // Simple check for client-side rendering
  if (typeof window === 'undefined') {
    return <div style={{ height: `${height}px` }} className="w-full bg-gray-200 animate-pulse rounded-md" />;
  }

  return (
    <div className="flex justify-center">
      <Barcode 
        value={value} 
        height={height} 
        displayValue={displayValue} 
        width={2} 
        fontSize={14}
        background="transparent" 
      />
    </div>
  );
}
