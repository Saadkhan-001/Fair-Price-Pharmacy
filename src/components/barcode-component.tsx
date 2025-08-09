
'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const Barcode = dynamic(() => import('react-barcode'), { ssr: false });

interface BarcodeComponentProps {
  value: string;
  height?: number;
  displayValue?: boolean;
}

class BarcodeErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Barcode component failed to load:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return <p className="text-center text-xs text-red-500">[Barcode failed to load]</p>;
    }

    return this.props.children;
  }
}

export function BarcodeComponent({ value, height = 50, displayValue = false }: BarcodeComponentProps) {
  return (
    <BarcodeErrorBoundary>
      <Barcode value={value} height={height} displayValue={displayValue} />
    </BarcodeErrorBoundary>
  );
}
