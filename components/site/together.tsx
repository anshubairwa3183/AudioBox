'use client';

import { useEffect, useRef, useState } from 'react';

import { speakers, stage } from '@/lib/stage';

import { speakerIcons } from './icons';

const kinds = ['Wired', 'Bluetooth', 'HDMI', 'USB'];
const MAIN = 1; // The Bluetooth speaker is the main one, as AudioBox recommends.

/* The page's version of the app's speaker switches. They light the 3D speakers. */
export function Together() {
  const [on, setOn] = useState([true, true, true, true]);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    stage.on = on;
    stage.refresh?.();
  }, [on]);

  useEffect(() => {
    const el = row.current!;
    stage.place = (xs) => {
      el.classList.toggle('placed', xs.length > 0);
      xs.forEach((x, i) => (el.children[i] as HTMLElement).style.setProperty('--x', `${x.toFixed(1)}px`));
    };
    return () => { stage.place = null; };
  }, []);

  const playing = speakers.filter((_, i) => on[i]).length;
  return (
    <>
      <div className="switches" ref={row}>
        {speakers.map((name, i) => {
          const Icon = speakerIcons[i];
          const text = (
            <>
              <Icon />
              <span className="switch-name">{name}<small>{i === MAIN ? 'Main speaker' : `${kinds[i]}, ${on[i] ? 'on' : 'off'}`}</small></span>
            </>
          );
          return i === MAIN ? (
            <div key={name} className="speaker-switch is-on">{text}</div>
          ) : (
            <button
              key={name} type="button" role="switch" aria-checked={on[i]} aria-label={name}
              className={on[i] ? 'speaker-switch is-on' : 'speaker-switch'}
              onClick={() => setOn((was) => was.map((v, j) => (j === i ? !v : v)))}
            >
              {text}<i className="toggle" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <output className="playing">Playing on {playing} {playing === 1 ? 'speaker' : 'speakers'}</output>
    </>
  );
}
