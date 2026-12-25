// Windows'ta terminal klasörü "c:" ile açarsa Vitest aynı dosyayı iki ayrı modül sanıp çöker.
// Bu yüzden testler her zaman büyük sürücü harfiyle başlatılır.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..').replace(/^[a-z]:/, (s) => s.toUpperCase());
const r = spawnSync(process.execPath, [path.join(kok, 'node_modules/vitest/vitest.mjs'), 'run', ...process.argv.slice(2)], { cwd: kok, stdio: 'inherit' });
process.exit(r.status ?? 1);
