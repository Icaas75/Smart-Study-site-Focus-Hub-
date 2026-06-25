import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mainPath = path.join(__dirname, '../frontend/javascript/main.js');
let main = fs.readFileSync(mainPath, 'utf8');
main = main.replace(/\r\n/g, '\n');

const startMarker = '/***********************\n * 1) OFFLINE CURRICULUM';
const endMarker = '/****************************************\n * 2) BUILD SUBJECT TABS';

const start = main.indexOf(startMarker);
const end = main.indexOf(endMarker);

if (start === -1 || end === -1) {
  console.error('Markers not found', { start, end });
  process.exit(1);
}

const header = `/***********************
 * 1) CURRICULUM (loaded from database)
 ***********************/
let CURRICULUM = {};

async function loadCurriculum() {
  const res = await fetch('/api/curriculum');
  if (!res.ok) throw new Error('Failed to load curriculum');
  const payload = await res.json();
  CURRICULUM = payload.curriculum || {};
  return CURRICULUM;
}

`;

main = main.slice(0, start) + header + main.slice(end);
fs.writeFileSync(mainPath, main);
console.log('Patched', mainPath);
