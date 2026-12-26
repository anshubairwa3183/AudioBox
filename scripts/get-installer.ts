import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

import { installer } from '../lib/installer';

/* Puts the installer in public/download, so visitors get it from the site's own address.
   It is too big for Git, so a build fetches it from INSTALLER_URL (Vercel Blob).
   Returns false when there is no installer to offer. A wrong or missing file stops the
   build, which leaves the previous version of the site online. */
export async function getInstaller() {
  const folder = 'public/download';
  const path = `${folder}/${installer.file}`;
  const url = process.env.INSTALLER_URL;
  if (!existsSync(path)) {
    if (!url) return false;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`INSTALLER_URL answered ${response.status}.`);
    const bytes = Buffer.from(await response.arrayBuffer());
    check(bytes);
    await mkdir(folder, { recursive: true });
    await writeFile(path, bytes);
    return true;
  }
  check(await readFile(path));
  return true;
}

function check(bytes: Buffer) {
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (sha256 !== installer.sha256) {
    throw new Error(`The installer is not ${installer.file} as described in lib/installer.ts (SHA-256 ${sha256}).`);
  }
}
