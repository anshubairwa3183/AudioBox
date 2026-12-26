'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';

import { sections } from '@/lib/site';
import { prefersCalm } from '@/lib/stage';

/* The logo's five bars as the page navigation. Each bar is a section and fills as you
   read it; bars near the pointer rise like a level meter. */
export function Dock() {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState('');

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = nav.current!;
    const items = [...root.querySelectorAll<HTMLElement>('a')];
    const triggers = sections.map(({ id }, i) =>
      ScrollTrigger.create({
        trigger: `#${id}`, start: 'top 55%', end: 'bottom 55%',
        onUpdate: (self) => items[i].style.setProperty('--read', self.progress.toFixed(3)),
        onRefresh: (self) => items[i].style.setProperty('--read', self.progress.toFixed(3)),
        onToggle: (self) => setActive((was) => (self.isActive ? id : was === id ? '' : was)),
      }),
    );

    const lift = items.map((item) => gsap.quickTo(item.querySelector('b'), 'scaleY', { duration: 0.35, ease: 'power3' }));
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || prefersCalm()) return;
      items.forEach((item, i) => {
        const r = item.getBoundingClientRect();
        lift[i](1 + 0.55 * Math.exp(-(((e.clientX - r.left - r.width / 2) / 70) ** 2)));
      });
    };
    const rest = () => lift.forEach((f) => f(1));
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', rest);
    return () => {
      triggers.forEach((t) => t.kill());
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', rest);
    };
  }, []);

  return (
    <nav ref={nav} className="dock" aria-label="Sections">
      <svg className="dock-shape" viewBox="0 0 520 72" preserveAspectRatio="none" aria-hidden="true">
        <path d="M27 .5h466q6 0 9 5l15 26q2.500 4.500 0 9l-15 26q-3 5-9 5H27q-6 0-9-5L3 40.500q-2.500-4.500 0-9l15-26q3-5 9-5Z" vectorEffect="non-scaling-stroke" />
      </svg>
      {sections.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
          <b aria-hidden="true"><i /></b>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
