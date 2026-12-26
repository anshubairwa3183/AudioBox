'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type CSSProperties, useEffect, useRef, useState } from 'react';

import { BEAT, prefersCalm, stage } from '@/lib/stage';

import { MinusIcon, PlayIcon, PlusIcon, SpeakerIcon, StopIcon } from './icons';

const LATE = 120; // The example Bluetooth speaker's lag, in ms.
const MAX = 200;

/* Two speakers, one of them late. The slider delays the early one, as in the app.
   Scrolling moves it until someone takes hold of it. The heading echoes by the same gap. */
export function Timing() {
  const [delay, setDelay] = useState(0);
  const [sounding, setSounding] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const audio = useRef<{ stop: () => void } | null>(null);
  const gap = LATE - delay; // Above 0: the Bluetooth speaker is heard second.

  useEffect(() => {
    stage.gap = gap;
    stage.refresh?.();
    canvas.current?.dispatchEvent(new Event('redraw'));
  }, [gap]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: '#timing', start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        if (held.current) return;
        setDelay(Math.round(LATE * gsap.utils.clamp(0, 1, (self.progress - 0.12) / 0.6)));
      },
      onLeave: () => audio.current?.stop(),
      onLeaveBack: () => audio.current?.stop(),
    });
    return () => {
      trigger.kill();
      audio.current?.stop();
    };
  }, []);

  /* The two lanes. Clicks travel left; what crosses the middle line is what you hear now. */
  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext('2d')!;
    const calm = prefersCalm();
    let raf = 0;
    let w = 0;
    let h = 0;
    const draw = (time: number) => {
      const t = calm ? 0.2 : time / 1000;
      const pxPerMs = Math.min(1.15, Math.max(0.62, w / 1200)); // Same scale on both lanes.
      const mid = w / 2;
      g.clearRect(0, 0, w, h);
      g.lineJoin = 'round';
      const lane = (y: number, late: number, color: string) => {
        const amp = h * 0.17;
        g.beginPath();
        for (let x = 0; x <= w; x += 1.5) {
          const ms = (x - mid) / pxPerMs + t * 1000 * 0.32 - late;
          const beat = BEAT * 1000 * 0.32;
          const since = ((ms % beat) + beat) % beat;
          const click = Math.exp(-since / 26) * Math.sin(since * 0.42) * Math.min(1, since / 4);
          g.lineTo(x, y - click * amp * 1.5);
        }
        const fade = g.createLinearGradient(0, 0, w, 0);
        fade.addColorStop(0, `${color}00`);
        fade.addColorStop(0.18, color);
        fade.addColorStop(0.82, color);
        fade.addColorStop(1, `${color}00`);
        g.strokeStyle = fade;
        g.lineWidth = 2;
        g.stroke();
      };
      const [a, b] = [h * 0.3, h * 0.72];
      lane(a, LATE - stage.gap, '#f5f7f6');
      lane(b, LATE, '#34d399');

      // Mark the gap on every pair of clicks.
      const beat = BEAT * 1000 * 0.32;
      const shift = (t * 1000 * 0.32) % beat;
      g.font = '500 12px "Geist Mono", monospace';
      g.textAlign = 'center';
      for (let i = -4; i <= 4; i++) {
        const at = (ms: number) => mid + (i * beat - shift + ms) * pxPerMs;
        const from = at(LATE - stage.gap);
        const to = at(LATE);
        const middle = (from + to) / 2;
        const alpha = Math.max(0, 1 - Math.abs(middle - mid) / (w * 0.42));
        if (!alpha) continue;
        g.globalAlpha = alpha;
        g.strokeStyle = Math.abs(stage.gap) < 1 ? '#34d399' : '#6b8a7a';
        g.lineWidth = 1;
        const y = (a + b) / 2;
        g.beginPath();
        g.moveTo(from, a + 12); g.lineTo(from, y); g.lineTo(to, y); g.lineTo(to, b - 34);
        g.stroke();
        if (Math.abs(stage.gap) >= 1 && beat * pxPerMs > 90) {
          g.fillStyle = '#f5f7f6';
          g.fillText(`${Math.abs(stage.gap)} ms`, middle, y - 8);
        }
      }
      g.globalAlpha = 1;
    };
    const loop = (time: number) => { draw(time); raf = requestAnimationFrame(loop); };
    const size = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * ratio;
      el.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };
    const redraw = () => { if (calm) draw(0); };
    const sizes = new ResizeObserver(size);
    sizes.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !calm) raf = requestAnimationFrame(loop);
    });
    seen.observe(el);
    el.addEventListener('redraw', redraw);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      el.removeEventListener('redraw', redraw);
    };
  }, []);

  const set = (value: number) => {
    held.current = true;
    setDelay(Math.min(MAX, Math.max(0, value)));
  };

  const clicks = () => {
    if (audio.current) return audio.current.stop();
    const ctx = new AudioContext();
    const tone = (when: number, side: number, pitch: number) => {
      const o = ctx.createOscillator();
      const v = ctx.createGain();
      const pan = ctx.createStereoPanner();
      o.frequency.value = pitch;
      pan.pan.value = side;
      v.gain.setValueAtTime(0.0001, when);
      v.gain.exponentialRampToValueAtTime(0.35, when + 0.002);
      v.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
      o.connect(v).connect(pan).connect(ctx.destination);
      o.start(when);
      o.stop(when + 0.06);
    };
    const beat = () => {
      const start = ctx.currentTime + 0.05;
      const early = Math.max(0, -stage.gap) / 1000;
      const late = Math.max(0, stage.gap) / 1000;
      tone(start + early, -0.6, 1500);
      tone(start + late, 0.6, 1100);
    };
    beat();
    const timer = setInterval(beat, 1000);
    audio.current = {
      stop: () => {
        clearInterval(timer);
        void ctx.close();
        audio.current = null;
        setSounding(false);
      },
    };
    setSounding(true);
  };

  const words = gap === 0 ? 'Lined up' : gap > 0 ? `Bluetooth is ${gap} ms late` : `Desk speakers are ${-gap} ms late`;
  return (
    <div className="timing" ref={root}>
      <div className="timing-head">
        <h2 className="echo" style={{ '--gap': gap } as CSSProperties} data-aligned={gap === 0 || undefined}>
          <span>Hear it once, not twice.</span>
          <span aria-hidden="true">Hear it once, not twice.</span>
        </h2>
        <p>
          Bluetooth plays late, so two speakers can sound like an echo. AudioBox reads the lag Windows
          reports and holds the faster speaker back. Then you finish by ear, 1 ms at a time.
        </p>
      </div>
      <div className="lanes">
        <canvas ref={canvas} aria-hidden="true" />
        <span className="lane-name">Desk speakers</span>
        <span className="lane-name">Bluetooth speaker</span>
      </div>
      <div className="delay-row">
        <SpeakerIcon />
        <div className="delay-name"><label htmlFor="delay">Desk speakers</label><output>{words}</output></div>
        <div className="delay-control">
          <button type="button" className="step" aria-label="1 ms earlier" disabled={delay === 0} onClick={() => set(delay - 1)}><MinusIcon /></button>
          <input
            id="delay" type="range" min={0} max={MAX} value={delay} data-cursor="Slide"
            aria-valuetext={`${delay} ms later. ${words}.`} style={{ '--fill': `${(delay / MAX) * 100}%` } as CSSProperties}
            onChange={(e) => set(Number(e.target.value))}
          />
          <button type="button" className="step" aria-label="1 ms later" disabled={delay === MAX} onClick={() => set(delay + 1)}><PlusIcon /></button>
          <output htmlFor="delay">{delay} ms later</output>
        </div>
        <button type="button" className="button quiet" aria-pressed={sounding} onClick={clicks}>
          {sounding ? <StopIcon /> : <PlayIcon />}{sounding ? 'Stop clicks' : 'Play test clicks'}
        </button>
      </div>
    </div>
  );
}
