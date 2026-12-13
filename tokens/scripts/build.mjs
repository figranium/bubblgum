import { readFile, writeFile, mkdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const source = JSON.parse(await readFile(new URL('src/tokens.json', root), 'utf8'));
const presets = JSON.parse(await readFile(new URL('src/accents.json', root), 'utf8'));
const flat = {};
function walk(o,p=[]) { for(const [k,v] of Object.entries(o)) { if(k.startsWith('$')) continue; if('$value' in v) flat[[...p,k].join('.')]=v; else walk(v,[...p,k]); } }
walk(source);
const kebab=s=>s.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase().replaceAll(".","-");
const resolve=function resolve(v,seen=[]){if(typeof v==="string"&&/^\{[^}]+\}$/.test(v)){let k=v.slice(1,-1);if(!flat[k]||seen.includes(k))throw Error(k);return resolve(flat[k].$value,[...seen,k]);}return v};
const cssValue=function cssValue(v,t){if(typeof v==="string"&&/^\{[^}]+\}$/.test(v))return `var(--bubblgum-${kebab(v.slice(1,-1))})`;if(t==="color")return v.hex;if(t==="dimension"||t==="duration")return `${v.value}${v.unit}`;if(t==="fontFamily")return v.map(x=>x.includes(" ")?JSON.stringify(x):x).join(", ");if(t==="cubicBezier")return `cubic-bezier(${v.join(", ")})`;return String(v)};
const colors=Object.fromEntries(Object.entries(source.color));
let lines=["/* Generated from src/tokens.json; do not edit. */",":root {"];
for(const [k,v] of Object.entries(flat)) if(!k.startsWith("semantic.")) lines.push(`  --bubblgum-${kebab(k)}: ${cssValue(v.$value,v.$type)};`);
for(const k of Object.keys(source.color).slice(0,9)) lines.push(`  --bubblgum-${k}: var(--bubblgum-color-${k});`);
for(const theme of ["light","dark"]){if(theme==="dark")lines.push("}",'[data-theme="dark"] {');for(const [k,v] of Object.entries(flat))if(k.startsWith("semantic."+theme+"."))lines.push(`  --bubblgum-role-${kebab(k.split(".").slice(2).join("."))}: ${cssValue(v.$value,v.$type)};`);}
lines.push("}");
const accentPresets = {};
const defaultColors = Object.fromEntries(Object.entries(colors).map(([key, token]) => [key, token.$value.hex]));
function luminance(hex) {
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const value = parseInt(hex.slice(1 + 2*i, 3 + 2*i), 16) / 255;
    return sum + weight * (value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  }, 0);
}
const brandKeys = ["pink", "blush", "ink", "accent", "hover", "muted", "mauve", "line", "paper", "dark", "darkSurface"];
for (const [id, { label, colors: overrides }] of Object.entries(presets)) {
  if (!/^[a-z]+$/.test(id) || !label || (id !== "pink" && !overrides)) throw Error("Invalid accent: " + id);
  if (overrides && (Object.keys(overrides).length !== brandKeys.length || brandKeys.some(key => !/^#[0-9a-f]{6}$/.test(overrides[key]))))
    throw Error("Incomplete accent: " + id);
  const values = { ...defaultColors, ...overrides };
  for (const [fg, bg] of [["ink", "pink"], ["ink", "paper"], ["ink", "blush"], ["paper", "accent"], ["muted", "paper"], ["blush", "dark"], ["blush", "ink"], ["pink", "dark"]]) {
    const [a, b] = [luminance(values[fg]), luminance(values[bg])].sort((x,y) => y-x);
    if ((a + .05) / (b + .05) < 4.5) throw Error(`Accent contrast below 4.5:1: ${id} ${fg}/${bg}`);
  }
  accentPresets[id] = { label, color: values.pink };
  if (overrides) {
    lines.push(`:root[data-accent="${id}"] {`);
    for (const [key, hex] of Object.entries(overrides)) lines.push(`  --bubblgum-color-${kebab(key)}: ${hex};`);
    lines.push("}");
  }
}
lines.push("@media (prefers-reduced-motion: reduce) {","  :root {",...["duration-fast: 0ms","duration-standard: 0ms","duration-expressive: 0ms","max-expansion: 0","content-coupling: 0","preset-restrained: 0","preset-elastic: 0","preset-expressive: 0","hover-magnetism: 0","hover-contour-attraction: 0","release-compression: 0","release-expansion: 0","chain-transfer: 0","chain-compression: 0","chain-rebound: 0","morph-rotation: 0","morph-overshoot: 0","morph-pulse: 0","organic-idle-activity: 0","hover-weight-delta: 0","hover-roundness-delta: 0","press-weight-delta: 0","press-roundness-delta: 0","mobile-finger-follow: 0","mobile-contour-attraction: 0","mobile-max-displacement: 0px","mobile-drag-limit: 0px","mobile-compression: 0","mobile-expansion: 0","mobile-content-coupling: 0"].map(x=>"    --bubblgum-motion-"+x+";"),"  }","}","");
const css=lines.join("\n");
const resolved=Object.fromEntries(Object.entries(flat).map(([k,t])=>[k,resolve(t.$value)]));
const json=JSON.stringify(resolved,null,2)+'\n';
const outputs={'tokens.css':css,'tokens.json':json,'index.js':'export const tokens = '+json.trim()+';\nexport const accentPresets = '+JSON.stringify(accentPresets,null,2)+';\nexport default tokens;\n','index.d.ts':'export declare const tokens: Readonly<Record<string, unknown>>;\nexport type AccentName = '+Object.keys(accentPresets).map(x=>JSON.stringify(x)).join(' | ')+';\nexport declare const accentPresets: Readonly<Record<AccentName, Readonly<{label: string; color: string}>>>;\nexport default tokens;\n'};
const check=process.argv.includes('--check');
if(!check) await mkdir(new URL('dist/',root),{recursive:true});
for(const [file,content] of Object.entries(outputs)) { const path=new URL('dist/'+file,root); if(check) { if(await readFile(path,'utf8')!==content) throw new Error('Stale output: '+file); } else await writeFile(path,content); }
console.log(check?'Tokens verified':'Tokens built');
