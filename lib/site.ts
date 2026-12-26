import { installer } from './installer';

/* Set by vite.config.ts: whether this build has the installer in public/download. */
declare const __HAS_INSTALLER__: boolean;

export const site = {
  url: 'https://audio-box-psi.vercel.app',

  /* Where "Download for Windows" goes. Without an installer in the build it is empty and
     the site says "Coming soon" instead. See docs/website.md. */
  downloadUrl: __HAS_INSTALLER__ ? `/download/${installer.file}` : '',
  version: installer.version,
  installerSize: installer.size,
  comingSoon: ['Android', 'iOS'], // Shown beside the download, not as links.

  /* To change the trailer, replace these files in /public/video (or point elsewhere). */
  trailer: {
    full: '/video/audiobox-trailer.mp4', // Loads only after someone presses play.
    loop: '/video/audiobox-loop.mp4', // Short and silent, plays inside the frame.
    poster: '/video/audiobox-poster.webp',
    length: '41 seconds',
  },
};

export const sections = [
  { id: 'together', label: 'Together' },
  { id: 'timing', label: 'Timing' },
  { id: 'per-app', label: 'Per app' },
  { id: 'trailer', label: 'Trailer' },
  { id: 'download', label: 'Download' },
] as const;
