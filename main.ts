// Twin Lanterns hand-in program.
//
// The game itself is a folder of offline static files. This small Node 22
// program copies that folder and the real browser screenshots into the
// grader output, then asks make.fun's vendored library to describe exactly
// those bytes in dossier.json. Running it twice produces the same output.
//
// Local check:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const limits: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

mkdirSync(destination, { recursive: true });
cpSync(join(repo, 'game'), join(destination, 'game'), { recursive: true });

const shots = join(repo, 'screenshots');
mkdirSync(join(destination, 'screenshots'), { recursive: true });
if (existsSync(shots)) {
  cpSync(shots, join(destination, 'screenshots'), { recursive: true });
}

writeFileSync(join(destination, 'dossier.json'), buildDossier(destination, limits));
