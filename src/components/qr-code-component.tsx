
'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';

interface QRCodeComponentProps {
  data: string;
  size?: number;
}

export function QRCodeComponent({ data, size = 128 }: QRCodeComponentProps) {
  const qrCodeUrl = useMemo(() => {
    const encodedData = encodeURIComponent(data);
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedData}&format=svg`;
  }, [data, size]);

  return (
    <div className="flex items-center justify-center">
      <Image 
        src={qrCodeUrl}
        alt="QR Code"
        width={size}
        height={size}
        unoptimized // Necessary for external SVGs
      />
    </div>
  );
}
