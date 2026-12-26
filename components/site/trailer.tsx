'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';

import { site } from '@/lib/site';

import { PlayIcon } from './icons';

/* The trailer arrives inside the logo's hexagon and opens to full width as you scroll.
   A short silent loop plays until someone asks for the film, which then has its sound. */
export function Trailer() {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ scrollTrigger: { trigger: '#trailer', start: 'top 70%', end: 'top -45%', scrub: true } })
        .fromTo([frame.current, frame.current!.firstElementChild],
          { clipPath: 'polygon(50% 4%, 74% 28%, 74% 72%, 50% 96%, 26% 72%, 26% 28%)' },
          { clipPath: 'polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%, 0% 0%)', ease: 'power1.inOut' });
      const video = loop.current;
      const seen = new IntersectionObserver(([entry]) => {
        if (!video) return;
        if (entry.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      }, { rootMargin: '20%' });
      seen.observe(frame.current!);
      return () => seen.disconnect();
    });
    // Never leave the film talking to an empty room.
    const quiet = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) film.current?.pause(); });
    quiet.observe(frame.current!);
    return () => {
      media.revert();
      quiet.disconnect();
    };
  }, []);

  const watch = () => {
    setPlaying(true);
    loop.current?.pause();
    const video = film.current!;
    video.src = site.trailer.full;
    void video.play().catch(() => undefined);
    video.focus({ preventScroll: true });
    // Bring the frame to its full size if it is still opening.
    const top = document.querySelector('#trailer')!.getBoundingClientRect().top + scrollY + innerHeight * 0.46;
    if (scrollY < top) scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <div className="screen" ref={frame}>
      <div className="screen-in">
      <video ref={loop} className="loop" src={site.trailer.loop} poster={site.trailer.poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      {/* The film has no speech: everything it says is written on screen, so there is nothing to caption. */}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <video ref={film} className="film" hidden={!playing} controls playsInline preload="none" aria-label="AudioBox trailer" onEnded={() => setPlaying(false)} />
      {!playing && (
        <button type="button" className="watch" onClick={watch} data-cursor="Play" aria-label={`Watch the trailer with sound, ${site.trailer.length}`}>
          <span className="watch-pill"><span className="watch-disc"><PlayIcon /></span>
          <span className="watch-text">Watch with sound<small>{site.trailer.length}</small></span></span>
        </button>
      )}
      </div>
    </div>
  );
}
