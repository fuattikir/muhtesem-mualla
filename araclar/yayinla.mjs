// Oyunu derler ve gh-pages dalına gönderir: npm run yayinla
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dist = path.join(kok, 'dist');
const git = (yer, ...a) => execFileSync('git', a, { cwd: yer, encoding: 'utf8' }).trim();
const adres = git(kok, 'remote', 'get-url', 'origin'), ad = git(kok, 'config', 'user.name'), posta = git(kok, 'config', 'user.email'), surum = git(kok, 'rev-parse', '--short', 'HEAD');
execFileSync(process.execPath, [path.join(kok, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'warn'], { cwd: kok, stdio: 'inherit' });
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
git(dist, 'init', '-q', '-b', 'gh-pages'); git(dist, 'config', 'user.name', ad); git(dist, 'config', 'user.email', posta); git(dist, 'config', 'core.autocrlf', 'false');
git(dist, 'add', '-A'); git(dist, 'commit', '-q', '-m', `Yayın: ${surum}`);
git(dist, '-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential', 'push', '-q', '--force', adres, 'gh-pages'); // bu dal yalnızca derlenmiş oyunu tutar
fs.rmSync(path.join(dist, '.git'), { recursive: true, force: true });
console.log('yayınlandı:', surum);
