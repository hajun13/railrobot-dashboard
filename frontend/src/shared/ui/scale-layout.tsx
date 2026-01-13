'use client';

import React, { useEffect, useState, useRef } from 'react';

export default function ScaleLayout({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      const currentWidth = window.innerWidth;
      const currentHeight = window.innerHeight;
      
      // Target resolution
      const targetWidth = 1920;
      const targetHeight = 1080;

      // Calculate ratios
      const widthRatio = currentWidth / targetWidth;
      const heightRatio = currentHeight / targetHeight;

      // Use the smaller ratio to ensure "contain" fit
      // Subtract a margins (0.95) to prevent cutoff by OS UI (dock/taskbar)
      const newScale = Math.min(widthRatio, heightRatio) * 0.95;
      
      setScale(newScale);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div 
      className="fixed inset-0 w-full h-full bg-slate-900 flex items-center justify-center overflow-hidden"
    >
        <div
            ref={containerRef}
            style={{
                width: '1920px',
                height: '1080px',
                transform: `scale(${scale})`,
                transformOrigin: 'center center',
                display: 'flex',
                filter: 'drop-shadow(0 25px 25px rgb(0 0 0 / 0.5))'
            }}
        >
            {children}
        </div>
    </div>
  );
}
