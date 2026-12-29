// Copies the pages into a folder on a static site (GitHub Pages, Netlify, any web host)
// and points them at the API.
//   node scripts/build-site.js ../my-site/quiz https://boole-quiz.example.workers.dev
// Leave the address off and the pages run in try-it mode, on one device.
import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [dir, api] = process.argv.slice(2);
if (!dir) { console.error('Say where to put it: node scripts/build-site.js <folder> [api address]'); process.exit(1); }
if (api && !/^https?:\/\//.test(api)) { console.error('The API address should start with https://'); process.exit(1); }
rmSync(dir, { recursive: true, force: true });
cpSync(fileURLToPath(new URL('../web/', import.meta.url)), dir, { recursive: true });
writeFileSync(`${dir}/config.js`, `window.QUIZ_CONFIG = { api: ${JSON.stringify(api ?? null)} };\n`);
console.log(`Pages written to ${dir}${api ? `, talking to ${api}` : ' in try-it mode'}`);
