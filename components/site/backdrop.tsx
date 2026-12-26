'use client';

import { useEffect, useRef } from 'react';

import { prefersCalm } from '@/lib/stage';

/* Loads the 3D scene after the page is readable. Without WebGL the plain dark page stays. */
export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void import('./scene')
      .then(({ startScene }) => {
        if (!gone && canvas.current) stop = startScene(canvas.current, prefersCalm());
      })
      .catch((error: unknown) => console.warn('3D backdrop unavailable:', error));
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return <canvas ref={canvas} className="backdrop" aria-hidden="true" />;
}
