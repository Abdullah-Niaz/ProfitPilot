import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Mongoose } from 'mongoose';
import { fileURLToPath } from 'node:url';
const local = fileURLToPath(new URL('../../../.local/', import.meta.url));
export const demoUri =
  'mongodb://127.0.0.1:27018/financial_crm_demo?replicaSet=crmDemo';
export const demoExists = () =>
  existsSync(path.join(local, 'mongo-demo', 'WiredTiger'));

export function mongoBinary() {
  return (
    process.env.MONGOD_BINARY ||
    [
      path.join(local, 'mongod.exe'),
      'C:/Program Files/MongoDB/Server/9.0/bin/mongod.exe',
      'C:/Program Files/MongoDB/Server/8.2/bin/mongod.exe',
    ].find(existsSync) ||
    'mongod'
  );
}

export async function ensureDemoDatabase({ initialize = false } = {}) {
  const mongoose = new Mongoose();
  await fs.mkdir(path.join(local, 'mongo-demo'), { recursive: true });
  const direct =
    'mongodb://127.0.0.1:27018/financial_crm_demo?directConnection=true';
  let started = false;
  try {
    await mongoose.connect(direct, { serverSelectionTimeoutMS: 1500 });
  } catch {
    await mongoose.disconnect();
    const child = spawn(
      mongoBinary(),
      [
        '--dbpath',
        path.join(local, 'mongo-demo'),
        '--port',
        '27018',
        '--bind_ip',
        '127.0.0.1',
        '--replSet',
        'crmDemo',
        '--wiredTigerCacheSizeGB',
        '0.25',
        '--logpath',
        path.join(local, 'mongo-demo.log'),
        '--logappend',
      ],
      { detached: true, windowsHide: true, stdio: 'ignore' },
    );
    let failed;
    child.once('error', (error) => {
      failed =
        error.code === 'ENOENT'
          ? new Error(
              'MongoDB server not found. Set MONGOD_BINARY to the mongod executable.',
              { cause: error },
            )
          : error;
    });
    child.unref();
    await fs.writeFile(
      path.join(local, 'mongo-demo.pid'),
      String(child.pid || ''),
    );
    started = true;
    for (let i = 0; i < 50; i++) {
      if (failed) throw failed;
      try {
        await mongoose.connect(direct, { serverSelectionTimeoutMS: 500 });
        break;
      } catch (e) {
        if (i === 49) throw e;
        await new Promise((r) => setTimeout(r, 300));
      }
    }
  }
  try {
    const admin = mongoose.connection.db.admin();
    let hello = await admin.command({ hello: 1 });
    if (!hello.setName) {
      if (!initialize || !started || !hello.isreplicaset)
        throw new Error(
          'Port 27018 is occupied by an unrelated MongoDB; no changes made.',
        );
      await admin.command({
        replSetInitiate: {
          _id: 'crmDemo',
          members: [{ _id: 0, host: '127.0.0.1:27018' }],
        },
      });
    } else if (hello.setName !== 'crmDemo')
      throw new Error(
        'Port 27018 belongs to another replica set; no changes made.',
      );
    for (let i = 0; i < 100; i++) {
      hello = await admin.command({ hello: 1 });
      if (hello.setName === 'crmDemo' && hello.isWritablePrimary) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    if (hello.setName !== 'crmDemo' || !hello.isWritablePrimary)
      throw new Error('Demo replica set is not ready');
  } finally {
    await mongoose.disconnect();
  }
}
