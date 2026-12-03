import { spawn } from 'node:child_process';

/**
 * Open a url with the OS default handler (browser).
 *
 * Resolves once the launcher is spawned and rejects if it cannot be started.
 */
export function openURL(url: string): Promise<void> {
  const isWindows = process.platform === 'win32';
  const isMacOS = process.platform === 'darwin';

  let cmd = 'xdg-open';
  let args = [url];
  if (isWindows) {
    cmd = 'cmd';
    args = ['/c', 'start', '""', url.replace(/&/g, '^&')];
  } else if (isMacOS) {
    cmd = 'open';
  }

  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: 'ignore',
      detached: !isWindows,
      windowsHide: true,
    });
    child.on('error', reject);
    child.on('spawn', () => {
      child.off('error', reject);
      child.unref();
      resolve();
    });
  });
}
