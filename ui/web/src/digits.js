// Native text is authoritative. Optional morph uses genuine font outlines, never hand-drawn numerals.
let enginePromise;
const cache=new Map();
function engine(){return enginePromise??=Promise.all([import('opentype.js'),import('flubber'),fetch(new URL('../../../fonts/bubblgum-sans/fonts/variable/BubblgumSans-Variable.ttf',import.meta.url)).then(r=>{if(!r.ok)throw Error('Font unavailable');return r.arrayBuffer()})]).then(([ot,fl,buffer])=>({font:(ot.default??ot).parse(buffer),flubber:fl.default??fl})).catch(()=>null)}
export function prepareDigits(){return engine()}
export function animateDigits(el,from,to){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const bounce=el.animate?.([{transform:'scale(.85)'},{transform:'scale(1.09)',offset:.32},{transform:'scale(.98)',offset:.68},{transform:'scale(1)'}],{duration:230,easing:'ease-out'});
 let cancelled=false,frame=0,overlay;
 // Never wait for assets on the interaction path. If the engine isn't ready, bounce only.
 if(ready&&/^\d+$/.test(from)&&/^\d+$/.test(to)&&from.length===to.length&&from.length<=8){
 try{
 const ns='http://www.w3.org/2000/svg',size=40,width=el.getBoundingClientRect().width,height=el.getBoundingClientRect().height;
 if(width>0&&height>0){
 const glyph=s=>{if(!cache.has(s))cache.set(s,ready.font.getPath(s,0,0,size).toPathData(2));return cache.get(s)};
 const contours=s=>glyph(s).match(/M[^M]+/g)||[];
 const box=ready.font.getPath(to,0,0,size).getBoundingBox();
 const pairs=[];const a=contours(from),b=contours(to);
 const center=p=>{const nums=p.match(/-?\d+(?:\.\d+)?/g)||[];return [Number(nums[0])||0,Number(nums[1])||0]};
 const tiny=p=>{const [x,y]=center(p);return 'M'+x+','+y+'l0.001,0l0,0.001Z'};
 for(let i=0;i<Math.max(a.length,b.length);i++)pairs.push(ready.flubber.interpolate(a[i]||tiny(b[i]),b[i]||tiny(a[i]),{maxSegmentLength:2}));
 overlay=document.createElementNS(ns,'svg');overlay.setAttribute('viewBox',`${box.x1-4} ${box.y1-4} ${box.x2-box.x1+8} ${box.y2-box.y1+8}`);overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';const p=document.createElementNS(ns,'path');p.setAttribute('fill','currentColor');p.setAttribute('fill-rule','evenodd');p.style.color=getComputedStyle(el).color;overlay.append(p);el.append(overlay);el.style.color='transparent';const start=performance.now();const tick=now=>{if(cancelled)return;const t=Math.min(1,(now-start)/140);p.setAttribute('d',pairs.map(fn=>fn(t*t*(3-2*t))).join(' '));if(t<1)frame=requestAnimationFrame(tick);else{overlay.remove();el.style.color='';}};frame=requestAnimationFrame(tick);
 }
 }catch{overlay?.remove();el.style.color=''}
 }
 return()=>{cancelled=true;cancelAnimationFrame(frame);bounce?.cancel();overlay?.remove();el.style.color=''};
}
let ready=null;
if(typeof window!=='undefined'){const warm=()=>prepareDigits().then(x=>{ready=x});if('requestIdleCallback'in window)window.requestIdleCallback(warm);else setTimeout(warm,0)}
