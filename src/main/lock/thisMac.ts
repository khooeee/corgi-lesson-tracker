import { execFileSync } from 'node:child_process';

export interface Mac {
  /** Never changes, unlike a name or a network address. */
  id: string;
  /** What its owner calls it, such as “Sam’s MacBook Air”. */
  name: string;
}

/** The Mac the app is running on. */
export function thisMac(): Mac {
  const hardware = execFileSync('/usr/sbin/ioreg', ['-rd1', '-c', 'IOPlatformExpertDevice'], { encoding: 'utf8' });
  const id = hardware.match(/"IOPlatformUUID" = "([^"]+)"/)?.[1];
  if (!id) throw new Error('Can’t tell which Mac this is.');
  const name = execFileSync('/usr/sbin/scutil', ['--get', 'ComputerName'], { encoding: 'utf8' }).trim();
  return { id, name };
}
