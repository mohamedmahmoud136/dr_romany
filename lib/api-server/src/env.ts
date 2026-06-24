import * as dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

function findEnvPath(startDir: string): string {
  let current = path.resolve(startDir);

  while (true) {
    const candidate = path.join(current, '.env');
    if (fs.existsSync(candidate)) return candidate;

    const parent = path.dirname(current);
    if (parent === current) return path.resolve(startDir, '.env');
    current = parent;
  }
}

dotenv.config({ path: findEnvPath(process.cwd()) });
