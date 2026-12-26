'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { useEffect, useRef } from 'react';

const BARS = [0.3, 0.58, 1, 0.58, 0.3]; // The logo's five bars.

/* Page-wide motion: smooth scrolling, headings that rise word by word, buttons that lean
   towards the pointer, and a five-bar cursor companion that dances with pointer speed. */
export function Motion() {
  const follower = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ lerp: 0.11, anchors: { duration: 1.4 } });
      lenis.on('scroll', () => ScrollTrigger.update());
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const splits: SplitText[] = [];
      let live = true;
      void document.fonts.ready.then(() => {
        if (!live) return;
        gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) => {
          if (el.getBoundingClientRect().top < innerHeight * 0.8) return; // Already being read.
          splits.push(
            SplitText.create(el, {
              type: 'lines,words', mask: 'lines', linesClass: 'rise-line', autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.words, {
                  yPercent: 110, rotate: 5, duration: 1, ease: 'expo.out', stagger: 0.045,
                  scrollTrigger: { trigger: el, start: 'top 84%' },
                }),
            }),
          );
        });
        ScrollTrigger.refresh();
      });

      return () => {
        live = false;
        splits.forEach((s) => s.revert());
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });

    media.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const el = follower.current!;
      const bars = [...el.querySelectorAll<HTMLElement>('i')];
      const word = el.querySelector('span')!;
      const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
      const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
      const at = { x: 0, y: 0 };
      let speed = 0;
      let seen = false;

      const move = (e: PointerEvent) => {
        speed = Math.min(1, speed + Math.hypot(e.clientX - at.x, e.clientY - at.y) / 260);
        at.x = e.clientX;
        at.y = e.clientY;
        if (!seen) {
          gsap.set(el, { x: at.x, y: at.y });
          seen = true;
        }
        x(at.x);
        y(at.y);
        el.classList.add('seen');
      };
      const over = (e: PointerEvent) => {
        const text = (e.target as Element).closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
        if (text) word.textContent = text;
        el.classList.toggle('says', Boolean(text));
        el.classList.toggle('on-control', !text && Boolean((e.target as Element).closest('a, button, input, summary, video')));
      };
      const leave = () => el.classList.remove('seen');
      const tick = (time: number) => {
        speed *= 0.93;
        bars.forEach((bar, i) => {
          const wave = 0.5 + 0.5 * Math.sin(time * 11 + i * 1.9);
          bar.style.transform = `scaleY(${BARS[i] * (0.45 + 0.1 * wave) + speed * (0.35 + 0.65 * wave) * 0.9})`;
        });
      };
      addEventListener('pointermove', move, { passive: true });
      addEventListener('pointerover', over, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      gsap.ticker.add(tick);

      // Large buttons lean a little towards the pointer.
      const undo = gsap.utils.toArray<HTMLElement>('[data-magnet]').map((button) => {
        const bx = gsap.quickTo(button, 'x', { duration: 0.6, ease: 'elastic.out(1, .5)' });
        const by = gsap.quickTo(button, 'y', { duration: 0.6, ease: 'elastic.out(1, .5)' });
        const pull = (e: PointerEvent) => {
          const r = button.getBoundingClientRect();
          bx((e.clientX - r.left - r.width / 2) * 0.18);
          by((e.clientY - r.top - r.height / 2) * 0.28);
        };
        const rest = () => { bx(0); by(0); };
        button.addEventListener('pointermove', pull);
        button.addEventListener('pointerleave', rest);
        return () => {
          button.removeEventListener('pointermove', pull);
          button.removeEventListener('pointerleave', rest);
        };
      });

      return () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerover', over);
        document.documentElement.removeEventListener('pointerleave', leave);
        gsap.ticker.remove(tick);
        undo.forEach((f) => f());
      };
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={follower} className="follower" aria-hidden="true">
      {BARS.map((_, i) => <i key={i} />)}
      <span />
    </div>
  );
}
