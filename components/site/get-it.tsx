import { site } from '@/lib/site';

import { DownloadIcon } from './icons';

/* The real download. Shows "Coming soon" until lib/site.ts has a link. */
export function GetIt() {
  if (!site.downloadUrl) {
    return <p className="button primary big is-waiting">Coming soon for Windows</p>;
  }
  return (
    <a className="button primary big" href={site.downloadUrl} data-magnet>
      <DownloadIcon />Download for Windows
    </a>
  );
}
