import React from 'react';
import { BrandMonogram } from '@/components/common/BrandMonogram';

export default function Loading() {
  return (
    <div
      className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6"
      aria-busy="true"
      aria-label="Loading portfolio content"
    >
      <div className="flex flex-col items-center gap-4">
        <BrandMonogram variant="light" className="w-24 h-20 animate-pulse" />

        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent animate-bounce" />
          <span className="w-2 h-2 rounded-full bg-lime animate-bounce [animation-delay:0.15s]" />
          <span className="w-2 h-2 rounded-full bg-accent animate-bounce [animation-delay:0.3s]" />
        </div>
      </div>
    </div>
  );
}
