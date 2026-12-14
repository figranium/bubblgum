import { cp, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const out = join(root, '.npm-release');
const dest = join(out, 'bubblgum');
await rm(out, { recursive: true, force: true });
await mkdir(dest, { recursive: true });
const read = async p => JSON.parse(await readFile(p, 'utf8'));
const web = await read(join(root, 'ui/web/package.json'));
const motion = await read(join(root, 'motion/package.json'));
const dependencies = Object.fromEntries(Object.entries({...motion.dependencies, ...web.dependencies}).filter(([name]) => !name.startsWith('@bubblgum/')));
const external = id => Object.keys({...dependencies, ...web.peerDependencies}).some(name => id === name || id.startsWith(name + '/'));
await build({
  root: join(root, 'ui/web'), configFile: false,
  esbuild: { jsx: 'automatic' },
  build: {
    outDir: join(dest, 'dist'), emptyOutDir: true,
    lib: { entry: { index: join(root, 'ui/web/src/index.jsx'), motion: join(root, 'motion/index.js'), shapes: join(root, 'shapes/index.js'), tokens: join(root, 'tokens/dist/index.js') }, formats: ['es'], fileName: (_, name) => name + '.js', cssFileName: 'styles' },
    rollupOptions: { external }
  }
});
for (const [source, target] of [['ui/web/index.d.ts','index.d.ts'],['motion/index.d.ts','motion.d.ts'],['shapes/index.d.ts','shapes.d.ts'],['tokens/dist/index.d.ts','tokens.d.ts']]) {
  let types = await readFile(join(root, source), 'utf8');
  types = types.replace(/@bubblgum\/(motion|shapes|tokens)/g, './$1.js');
  await writeFile(join(dest, target), types);
}
for (const [source, target] of [['fonts/bubblgum-sans/fonts','fonts'],['fonts/bubblgum-sans/fonts.css','fonts.css'],['fonts/bubblgum-sans/OFL.txt','OFL.txt'],['shapes/svg','shapes/svg'],['shapes/src/shapes.json','shapes/shapes.json'],['tokens/dist/tokens.json','tokens.json'],['tokens/dist/tokens.css','tokens.css'],['skills','skills'],['README.md','README.md'],['LICENSE','LICENSE']]) {
  await mkdir(resolve(join(dest,target),'..'), {recursive:true});
  await cp(join(root, source), join(dest,target), {recursive:true});
}
for (const dir of ['motion','tokens','shapes','ui/web']) {
  for (const entry of await readdir(join(root,dir))) {
    if (/^(LICENSE|NOTICE)(\.|$)/i.test(entry)) await cp(join(root,dir,entry),join(dest,dir.replaceAll('/','-')+'-'+entry));
  }
}
const entry = name => ({types: './'+name+'.d.ts', import:'./dist/'+name+'.js'});
const manifest = {
  name:'bubblgum', version:process.env.BUBBLGUM_VERSION || web.version, type:'module', license:'Apache-2.0',
  description:'Figranium’s expressive design system, including components, motion, typography and agent skills.',
  exports:{'.':entry('index'),'./css':'./dist/styles.css','./motion':entry('motion'),'./shapes':entry('shapes'),'./tokens':entry('tokens'),'./fonts':'./fonts.css','./fonts/*':'./fonts/*','./shapes/svg/*':'./shapes/svg/*','./shapes/json':'./shapes/shapes.json','./tokens/json':'./tokens.json','./tokens/css':'./tokens.css','./skills/*':'./skills/*'},
  sideEffects:['**/*.css'], dependencies, peerDependencies:web.peerDependencies,
  repository:{type:'git',url:'git+https://github.com/figranium/bubblgum.git'},homepage:'https://figranium.dev/design',bugs:{url:'https://github.com/figranium/bubblgum/issues'},publishConfig:{access:'public'}
};
await writeFile(join(dest,'package.json'),JSON.stringify(manifest,null,2)+'\n');
execFileSync('npm',['pack','--pack-destination',out],{cwd:dest,stdio:'inherit'});
console.log('Single bubblgum tarball staged; nothing published.');
