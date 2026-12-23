import { execFileSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

if (!process.env.SOGS_FE_DIR) throw new Error('Set SOGS_FE_DIR to the local frontend directory.');
const cwd = resolve(process.env.SOGS_FE_DIR);
const container = process.env.SOGS_FE_CONTAINER;
if (container) {
  // The Compose frontend has its own node_modules and browser map settings.
  execFileSync('docker', ['exec', container, 'npm', 'run', 'build:demo'], { stdio: 'inherit' });
} else {
  execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'build:demo'], { cwd, stdio: 'inherit' });
}
const destination = 'public/onboarding';
rmSync(destination, { recursive: true, force: true });
cpSync(resolve(cwd, 'dist-demo'), destination, { recursive: true });
