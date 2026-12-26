import { site } from '@/lib/site';

import { DownloadIcon } from './icons';

/* The real download. Shows "Coming soon" until the build has an installer. */
export function GetIt() {
  if (!site.downloadUrl) {
    return <p className="button primary big is-waiting">Coming soon for Windows</p>;
  }
  return (
    <a className="button primary big" href={site.downloadUrl} download data-magnet>
      <DownloadIcon />Download for Windows
    </a>
  );
}
