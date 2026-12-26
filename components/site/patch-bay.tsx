'use client';

import gsap from 'gsap';
import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from 'react';

import { prefersCalm, speakers } from '@/lib/stage';

import { BrowserIcon, GameIcon, MusicIcon, speakerIcons } from './icons';

const apps = [
  { name: 'Music player', Icon: MusicIcon },
  { name: 'Browser', Icon: BrowserIcon },
  { name: 'Game', Icon: GameIcon },
];
type Cable = { x: number; y: number; sag: number };

/* Apps on one side, speakers on the other. Drag a cable, or pick an app and then a speaker. */
export function PatchBay() {
  const [routes, setRoutes] = useState([1, 2, 3]);
  const [picked, setPicked] = useState(0);
  const [aim, setAim] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const cables = useRef<Cable[]>(apps.map(() => ({ x: 0, y: 0, sag: 0 })));
  const current = useRef(routes);
  const drag = useRef<{ app: number; moved: boolean; x: number; y: number } | null>(null);
  const skipClick = useRef(false);

  const spot = useCallback((el: Element, side: 'left' | 'right') => {
    const r = el.getBoundingClientRect();
    const b = box.current!.getBoundingClientRect();
    return { x: r[side] - b.left, y: r.top - b.top + r.height / 2 };
  }, []);
  const parts = useCallback((kind: string) => [...box.current!.querySelectorAll<HTMLElement>(kind)], []);

  const paint = useCallback((i: number) => {
    const from = spot(parts('.patch-app')[i], 'right');
    const to = cables.current[i];
    const reach = Math.max(24, Math.abs(to.x - from.x) * 0.5);
    const d = `M${from.x} ${from.y}C${from.x + reach} ${from.y + to.sag} ${to.x - reach} ${to.y + to.sag} ${to.x} ${to.y}`;
    const group = parts('.cable')[i];
    group.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
    group.querySelector('circle')!.setAttribute('transform', `translate(${to.x} ${to.y})`);
  }, [parts, spot]);

  /* Where a cable ends. Two cables in one speaker sit side by side. */
  const target = useCallback((i: number, all: number[]) => {
    const at = spot(parts('.patch-speaker')[all[i]], 'left');
    const sharing = all.flatMap((s, j) => (s === all[i] ? [j] : []));
    return { x: at.x, y: at.y + (sharing.indexOf(i) - (sharing.length - 1) / 2) * 12 };
  }, [parts, spot]);

  const settle = useCallback((all: number[], animate = true) => {
    cables.current.forEach((c, i) => {
      if (drag.current?.app === i && drag.current.moved) return;
      const end = { ...target(i, all), sag: 14 };
      gsap.killTweensOf(c);
      if (!animate || prefersCalm()) {
        Object.assign(c, end);
        paint(i);
        return;
      }
      if (Math.hypot(end.x - c.x, end.y - c.y) > 20) c.sag += 60;
      gsap.to(c, { x: end.x, y: end.y, duration: 0.45, ease: 'power3.out', onUpdate: () => paint(i) });
      gsap.to(c, { sag: end.sag, duration: 1.3, ease: 'elastic.out(1, .35)', onUpdate: () => paint(i) });
    });
  }, [paint, target]);

  useEffect(() => {
    current.current = routes;
    settle(routes);
  }, [routes, settle]);

  useEffect(() => {
    const sizes = new ResizeObserver(() => settle(current.current, false));
    sizes.observe(box.current!);
    const all = cables.current;
    return () => {
      sizes.disconnect();
      all.forEach((c) => gsap.killTweensOf(c));
    };
  }, [settle]);

  const assign = (app: number, speaker: number) => setRoutes((was) => was.map((s, i) => (i === app ? speaker : s)));
  const nearest = (x: number, y: number) => {
    const b = box.current!.getBoundingClientRect();
    if (x - b.left < b.width * 0.45) return -1;
    let best = -1;
    let least = 90;
    parts('.patch-speaker').forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(y - r.top - r.height / 2);
      if (d < least) { least = d; best = i; }
    });
    return best;
  };
  const start = (app: number) => (e: ReactPointerEvent<Element>) => {
    if (e.button) return;
    skipClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { app, moved: false, x: e.clientX, y: e.clientY };
  };
  const move = (e: ReactPointerEvent<Element>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    d.moved = true;
    setPicked(d.app);
    const b = box.current!.getBoundingClientRect();
    const c = cables.current[d.app];
    gsap.killTweensOf(c);
    Object.assign(c, { x: e.clientX - b.left, y: e.clientY - b.top, sag: 34 });
    paint(d.app);
    setAim(nearest(e.clientX, e.clientY));
  };
  const drop = (e: ReactPointerEvent<Element>) => {
    const d = drag.current;
    drag.current = null;
    setAim(-1);
    if (!d?.moved) return;
    skipClick.current = true;
    const speaker = e.type === 'pointerup' ? nearest(e.clientX, e.clientY) : -1;
    if (speaker >= 0 && speaker !== routes[d.app]) assign(d.app, speaker);
    else settle(routes);
  };

  return (
    <div>
      <div className="patch" ref={box}>
        <fieldset className="patch-side" aria-label="Apps">
          {apps.map(({ name, Icon }, i) => (
            <button
              key={name} type="button" className="patch-app" aria-pressed={picked === i} data-cursor="Drag"
              aria-label={`${name}, playing on ${speakers[routes[i]]}`}
              onPointerDown={start(i)} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}
              onClick={() => { if (!skipClick.current) setPicked(i); skipClick.current = false; }}
            >
              <Icon /><span>{name}</span>
            </button>
          ))}
        </fieldset>
        <svg className="cables" aria-hidden="true">
          {apps.map(({ name }, i) => (
            <g key={name} className={picked === i ? 'cable is-picked' : 'cable'}>
              <path /><path className="signal" />
              <circle r="7" data-cursor="Drag" onPointerDown={start(i)} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} />
            </g>
          ))}
        </svg>
        <fieldset className="patch-side" aria-label={`Speaker for ${apps[picked].name}`}>
          {speakers.map((name, i) => {
            const Icon = speakerIcons[i];
            const heard = apps.filter((_, a) => routes[a] === i).map((a) => a.name);
            return (
              <button
                key={name} type="button" aria-pressed={routes[picked] === i} onClick={() => assign(picked, i)}
                className={`patch-speaker${heard.length ? ' is-on' : ''}${aim === i ? ' is-aimed' : ''}`}
              >
                <Icon /><span>{name}<small>{heard.join(', ') || 'Quiet'}</small></span>
              </button>
            );
          })}
        </fieldset>
      </div>
      <output className="patch-status">{apps[picked].name} plays on {speakers[routes[picked]]}</output>
    </div>
  );
}
