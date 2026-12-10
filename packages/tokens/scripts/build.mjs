import { readFile, writeFile, mkdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const source = JSON.parse(await readFile(new URL('src/tokens.json', root), 'utf8'));
const flat = {};
function walk(o,p=[]) { for(const [k,v] of Object.entries(o)) { if(k.startsWith('$')) continue; if('$value' in v) flat[[...p,k].join('.')]=v; else walk(v,[...p,k]); } }
walk(source);
const kebab=s=>s.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase().replaceAll(".","-");
const resolve=function resolve(v,seen=[]){if(typeof v==="string"&&/^\{[^}]+\}$/.test(v)){let k=v.slice(1,-1);if(!flat[k]||seen.includes(k))throw Error(k);return resolve(flat[k].$value,[...seen,k]);}return v};
const cssValue=function cssValue(v,t){if(typeof v==="string"&&/^\{[^}]+\}$/.test(v))return `var(--bubblgum-${kebab(v.slice(1,-1))})`;if(t==="color")return v.hex;if(t==="dimension"||t==="duration")return `${v.value}${v.unit}`;if(t==="fontFamily")return v.map(x=>x.includes(" ")?JSON.stringify(x):x).join(", ");if(t==="cubicBezier")return `cubic-bezier(${v.join(", ")})`;return String(v)};
const colors=Object.fromEntries(Object.entries(source.color));
let css=(function generate(){let lines=["/* Generated from src/tokens.json; do not edit. */",":root {"];for(const [k,t] of Object.entries(flat)){if(k.startsWith("semantic."))continue;lines.push(`  --bubblgum-${kebab(k)}: ${cssValue(t.$value,t.$type)};`)}for(const k of Object.keys(colors).slice(0,9))lines.push(`  --bubblgum-${k}: var(--bubblgum-color-${k});`);for(const [k,t] of Object.entries(flat))if(k.startsWith("semantic.light."))lines.push(`  --bubblgum-${kebab(k.slice(15))}: ${cssValue(t.$value,t.$type)};`);lines.push("}","[data-theme=\"dark\"] {");for(const [k,t] of Object.entries(flat))if(k.startsWith("semantic.dark."))lines.push(`  --bubblgum-${kebab(k.slice(14))}: ${cssValue(t.$value,t.$type)};`);lines.push("}","@media (prefers-reduced-motion: reduce) {","  :root {","    --bubblgum-motion-duration-fast: 0ms;","    --bubblgum-motion-duration-standard: 0ms;","    --bubblgum-motion-duration-expressive: 0ms;","    --bubblgum-motion-max-expansion: 0;","    --bubblgum-motion-content-coupling: 0;","    --bubblgum-motion-preset-restrained: 0;","    --bubblgum-motion-preset-elastic: 0;","    --bubblgum-motion-preset-expressive: 0;","  }","}","");return lines.join("\n")})();
for(const theme of ['light','dark']) for(const [k,t] of Object.entries(flat)) {
 if(!k.startsWith('semantic.'+theme+'.')) continue;
 const name=kebab(k.split('.').slice(2).join('.'));
 css=css.replace('  --bubblgum-'+name+': '+cssValue(t.$value,t.$type)+';', '  --bubblgum-role-'+name+': '+cssValue(t.$value,t.$type)+';');
}
const resolved=Object.fromEntries(Object.entries(flat).map(([k,t])=>[k,resolve(t.$value)]));
const json=JSON.stringify(resolved,null,2)+'\n';
const outputs={'tokens.css':css,'tokens.json':json,'index.js':'export const tokens = '+json.trim()+';\nexport default tokens;\n','index.d.ts':'export declare const tokens: Readonly<Record<string, unknown>>;\nexport default tokens;\n'};
const check=process.argv.includes('--check');
if(!check) await mkdir(new URL('dist/',root),{recursive:true});
for(const [file,content] of Object.entries(outputs)) { const path=new URL('dist/'+file,root); if(check) { if(await readFile(path,'utf8')!==content) throw new Error('Stale output: '+file); } else await writeFile(path,content); }
console.log(check?'Tokens verified':'Tokens built');
