// Harbor & Hearth · The Twice-Told Tide — entry hand-in (Node 22, stdlib only).
//
// The game lives in game/ as one offline HTML file: four coastal scenes
// (Harbor Dawn, Market Noon, Lighthouse Dusk, Observatory Night) shown as
// twin panels, with lantern hints, a 2x lens, streak scoring and penalties.
// This program copies game/ and screenshots/ into the output directory
// (/output under the grader, MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json through buildDossier from the vendored make.fun library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const TITLE = 'Harbor & Hearth · The Twice-Told Tide';
const SCENE_NAMES = ['Harbor Dawn', 'Market Noon', 'Lighthouse Dusk', 'Observatory Night'] as const;
const MECHANIC_NAMES = [
  'three lanterns per scene, hint for 40 stars, unspent lanterns worth 50',
  'two-times zoom lens on the pointer',
  'streak scoring, 100 stars plus 15 per streak step',
  'mis-click penalty: streak lost, +10 seconds, -25 stars',
  'found rings mirrored across both twins',
  'large still-hiding counter',
] as const;
const SCREENSHOTS = [
  '1-harbor-dawn.png',
  '2-market-noon.png',
  '3-lighthouse-dusk.png',
  '4-observatory-night.png',
] as const;

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps the scorer applies: at most 4 screenshots of 256 KiB, game/ inside
// its entry/byte/path limits, dossier text within 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageEntryFiles(): void {
  mkdirSync(destination, { recursive: true });
  cpSync(join(root, 'game'), join(destination, 'game'), { recursive: true });
  mkdirSync(join(destination, 'screenshots'), { recursive: true });
  const shots = join(root, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(destination, 'screenshots'), { recursive: true });
}

function emitDossier(): boolean {
  try {
    writeFileSync(join(destination, 'dossier.json'), buildDossier(destination, caps));
    return true;
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`${TITLE}: dossier refused — ${err.message}`);
      process.exitCode = 1;
      return false;
    }
    throw err;
  }
}

const COVER_SCREENSHOT = SCREENSHOTS[0];

function reportHandIn(): void {
  const present = SCREENSHOTS.filter(name => existsSync(join(root, 'screenshots', name)));
  console.log(`${TITLE} handed in: ${SCENE_NAMES.join(' · ')}`);
  console.log(`screenshots: ${present.length}/${SCREENSHOTS.length} (cover ${COVER_SCREENSHOT})`);
  console.log(`mechanics: ${MECHANIC_NAMES.join('; ')}`);
}

stageEntryFiles();
if (emitDossier()) reportHandIn();
