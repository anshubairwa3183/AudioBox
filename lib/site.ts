/* The few things that change between releases live here. */
const version = '1.1.0';

export const site = {
  url: 'https://audiobox-app.ayushmaanrohila.chatgpt.site',

  /* Where "Download for Windows" goes: the installer attached to the GitHub release
     tagged v<version>. Publish that release before this site, or the button leads
     nowhere. Set it to '' and the site says "Coming soon" instead. */
  downloadUrl: `https://github.com/anshubairwa3183/AudioBox/releases/download/v${version}/AudioBox-Setup-${version}.exe`,
  version,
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
