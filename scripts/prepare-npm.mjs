import { cp, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const out = join(root, '.npm-release');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const read = async p => JSON.parse(await readFile(p, 'utf8'));
const write = (p, v) => writeFile(p, JSON.stringify(v, null, 2) + '\n');
const packages = ['tokens', 'shapes', 'motion', 'ui/web'];
const versions = {};
for (const dir of packages) {
  const p = await read(join(root, dir, 'package.json'));
  versions[p.name] = p.version;
}
const metadata = dir => ({
  repository: { type: 'git', url: 'git+https://github.com/figranium/bubblgum.git', directory: dir },
  homepage: 'https://figranium.dev/design',
  bugs: { url: 'https://github.com/figranium/bubblgum/issues' },
  publishConfig: { access: 'public' }
});
for (const dir of packages) {
  const source = join(root, dir);
  const dest = join(out, dir.replaceAll('/', '-'));
  await mkdir(dest, { recursive: true });
  const p = await read(join(source, 'package.json'));
  delete p.private;
  delete p.scripts;
  delete p.devDependencies;
  for (const [name, version] of Object.entries(p.dependencies || {})) {
    if (version.startsWith('file:')) {
      if (!versions[name]) throw new Error('Unknown workspace dependency: ' + name);
      p.dependencies[name] = versions[name];
    }
  }
  Object.assign(p, metadata(dir));
  if (dir === 'ui/web') {
    await build({
      root: source, configFile: false,
      build: {
        outDir: join(dest, 'dist'), emptyOutDir: true,
        lib: { entry: join(source, 'src/index.jsx'), formats: ['es'], fileName: () => 'index.js', cssFileName: 'styles' },
        rollupOptions: { external: id => Object.keys({...p.dependencies, ...p.peerDependencies}).some(name => id === name || id.startsWith(name + '/')) && !id.endsWith('/css') }
      }
    });
    await cp(join(source, 'index.d.ts'), join(dest, 'index.d.ts'));
    p.exports = { '.': { types: './index.d.ts', import: './dist/index.js' }, './css': './dist/styles.css' };
    p.files = ['dist', 'index.d.ts', 'README.md', 'LICENSE', 'OFL.txt'];
    p.sideEffects = ['**/*.css'];
    await cp(join(root, 'fonts/bubblgum-sans/OFL.txt'), join(dest, 'OFL.txt'));
  } else {
    for (const item of p.files || []) {
      if (item === 'README.md' || item === 'LICENSE') continue;
      await cp(join(source, item), join(dest, item), { recursive: true });
    }
  }
  await cp(join(source, 'README.md'), join(dest, 'README.md'));
  if (p.license === 'MIT') await cp(join(source, 'LICENSE'), join(dest, 'LICENSE'));
  if (!p.license) throw new Error('License must be confirmed for ' + p.name);
  await write(join(dest, 'package.json'), p);
}
const fontDir = 'fonts/bubblgum-sans';
const fontDest = join(out, 'sans');
await mkdir(fontDest, { recursive: true });
for (const item of ['fonts', 'fonts.css', 'README.md', 'OFL.txt']) await cp(join(root, fontDir, item), join(fontDest, item), { recursive: true });
await write(join(fontDest, 'package.json'), {
  name: '@bubblgum/sans', version: process.env.BUBBLGUM_SANS_VERSION || '0.5.0', license: 'OFL-1.1',
  exports: { './css': './fonts.css', './fonts/*': './fonts/*' }, files: ['fonts', 'fonts.css', 'README.md', 'OFL.txt'], ...metadata(fontDir)
});
const skillDest = join(out, 'skills');
await mkdir(skillDest, { recursive: true });
for (const entry of await readdir(join(root, 'skills'), { withFileTypes: true })) {
  if (entry.isDirectory()) await cp(join(root, 'skills', entry.name), join(skillDest, entry.name), { recursive: true });
}
await write(join(skillDest, 'package.json'), {
  name: '@bubblgum/skills', version: '0.1.0', private: true, license: 'UNLICENSED',
  files: ['bubblgum-*'], ...metadata('skills')
});
for (const dir of [...packages.map(d => d.replaceAll('/', '-')), 'sans', 'skills']) {
  execFileSync('npm', ['pack', '--pack-destination', out], { cwd: join(out, dir), stdio: 'inherit' });
}
console.log('Tarballs staged only; nothing published.');
