/* The few things that change between releases live here. */
export const site = {
  url: 'https://audiobox-app.ayushmaanrohila.chatgpt.site',

  /* Where "Download for Windows" goes. Until this is a link to the installer, the
     download section says "Coming soon" instead of offering a dead button. */
  downloadUrl: '',
  version: '2.7.0',
  installerSize: '94 MB',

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
