/* What the page tells the 3D backdrop. Plain values, read once a frame, so moving a
   slider never re-renders the page. */
export const speakers = ['Desk speakers', 'Bluetooth speaker', 'Monitor', 'Headphones'] as const;

export const stage = {
  on: [true, true, true, true], // Which speakers are switched on in "Together".
  gap: 120, // How far apart the two speakers play in "Timing", in ms.
  /* Screen x of each 3D speaker, so its switch can sit under it. */
  place: null as null | ((x: number[]) => void),
  refresh: null as null | (() => void), // Asks for a new still picture under reduced motion.
};

export const BEAT = 1.5; // Seconds between two beats, everywhere on the page.
export const prefersCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
