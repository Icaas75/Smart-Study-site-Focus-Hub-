/**
 * One-time: copy the inline CURRICULUM block from main.js into defaultCurriculum.js
 * (only needed if main.js still has OFFLINE CURRICULUM).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mainPath = path.join(__dirname, '../frontend/javascript/main.js');
const outPath = path.join(__dirname, '../backend/data/defaultCurriculum.js');

let main = fs.readFileSync(mainPath, 'utf8').replace(/\r\n/g, '\n');

const match = main.match(
  /const CURRICULUM = (\{[\s\S]*?\n\});\s*\n+\/+\*{40,}\s*\n \* 2\) BUILD SUBJECT TABS/
);
if (!match) {
  console.error('Could not find CURRICULUM object in main.js');
  process.exit(1);
}

const body = `export default ${match[1]};\n`;
fs.writeFileSync(outPath, body);
console.log('Wrote', outPath);
