import { readFile, writeFile, mkdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const shapes = JSON.parse(await readFile(new URL('src/shapes.json',root),'utf8'));
const check = process.argv.includes('--check');
const outputs = {'index.js':'export const shapes = '+JSON.stringify(shapes,null,2)+';\nexport default shapes;\nexport { organicPath, organicViewBox } from \'./src/organic.js\';\n'};
for (const [name,s] of Object.entries(shapes)) {
 if (s.viewBox !== '0 0 100 100' || !/^M.*Z$/.test(s.path) || (s.path.match(/C/g)||[]).length !== 120) throw Error('Invalid contour: '+name);
 outputs['svg/'+name+'.svg']='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+s.viewBox+'"><path fill="currentColor" d="'+s.path+'"/></svg>\n';
}
if (!check) await mkdir(new URL('svg/',root),{recursive:true});
for (const [name,content] of Object.entries(outputs)) {const url=new URL(name,root);if(check){if(await readFile(url,'utf8')!==content)throw Error('Stale: '+name);}else await writeFile(url,content);}
console.log(check?'Shapes verified':'Shapes built');
