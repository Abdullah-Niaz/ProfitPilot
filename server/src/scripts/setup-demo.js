import fs from 'node:fs/promises';
import { constants } from 'node:fs';
import { demoUri, ensureDemoDatabase } from '../config/demo.js';

await ensureDemoDatabase({ initialize: true });
const original = await fs.readFile('.env', 'utf8');
try {
  await fs.copyFile('.env', '.env.before-demo', constants.COPYFILE_EXCL);
} catch (e) {
  if (e.code !== 'EEXIST') throw e;
}
let updated = original;
const values = { MONGO_URI: demoUri, NODE_ENV: 'development' };
for (const [key, value] of Object.entries(values)) {
  const re = new RegExp('^' + key + '=.*$', 'm');
  updated = re.test(updated)
    ? updated.replace(re, key + '=' + value)
    : updated + '\n' + key + '=' + value + '\n';
}
await fs.writeFile('.env', updated);
console.log(
  'Local demo replica set ready on port 27018. Original configuration saved in .env.before-demo; original database unchanged.',
);
