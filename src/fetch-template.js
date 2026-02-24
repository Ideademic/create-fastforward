import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGunzip } from 'node:zlib';
import * as tar from 'tar';

const TARBALL_URL =
  'https://github.com/Ideademic/fastforward/archive/refs/heads/main.tar.gz';

/**
 * Download the FastForward template tarball and extract it into `dest`.
 *
 * The GitHub tarball wraps files under `fastforward-main/`, so we strip
 * 1 directory level to land the template contents directly inside `dest`.
 */
export async function fetchTemplate(dest) {
  fs.mkdirSync(dest, { recursive: true });

  const res = await fetch(TARBALL_URL);

  if (!res.ok) {
    throw new Error(`Failed to download template: ${res.status} ${res.statusText}`);
  }

  await pipeline(
    res.body,
    createGunzip(),
    tar.extract({ cwd: dest, strip: 1 }),
  );
}
