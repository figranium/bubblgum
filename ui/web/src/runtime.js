import {SoftBody,ElasticChain,spring,presets} from '@bubblgum/motion/core';
import {shapes} from '@bubblgum/shapes';
const controllers=new Map(), groups=new Map();
let raf=0,previous=0,sequence=0;
const media=()=>window.matchMedia('(prefers-reduced-motion: reduce)');
const wake=()=>{if(!raf){previous=performance.now();raf=requestAnimationFrame(frame)}};
function frame(now){
 raf=0;const dt=Math.min(.1,(now-previous)/1000);previous=now;let busy=false;
 for(const c of controllers.values()){
  if(!c.body)continue;
  c.body.reduced=media().matches||c.el.disabled;
  c.f=c.body.step(dt);
  const target=c.el.getAttribute('aria-pressed')==='true'?(c.el.closest('.bg-chips')?1.18:1.1):1;
  if(c.body.reduced){c.selection.x=target;c.selection.v=0}else spring(c.selection,target,.12,.78);
  c.active=!!c.body.pointer||c.body.down||c.body.releaseAge<1.4||Math.abs(c.selection.x-target)>.0001||Math.abs(c.f.scale-1)>.0001||Math.abs(c.f.x)+Math.abs(c.f.y)>.001||c.tail>0;
  c.tail=Math.max(0,c.tail-dt);busy||=c.active;
 }
 for(const [el,g] of groups){
  const list=Array.from(el.children).map(e=>controllers.get(e)).filter(c=>c?.body&&c.f);
  if(!list.length)continue;
  if(g.count!==list.length){g.chain=new ElasticChain(list.length);g.count=list.length}
  g.chain.reduced=media().matches;
  const out=g.chain.step(list.map(c=>({scale:c.el.disabled?1:c.f.scale*c.selection.x,width:c.body.width,releaseAge:c.el.disabled?Infinity:c.body.releaseAge,priority:c.f.priority})),dt);
  list.forEach((c,i)=>{c.chain=out[i];busy||=Math.abs(out[i].x)>.001||Math.abs(out[i].widthScale-1)>.0001||Math.abs(out[i].heightScale-1)>.0001});
 }
 for(const c of controllers.values())if(c.f)draw(c);
 if(busy)raf=requestAnimationFrame(frame);
}
function draw(c){
 const {el,f,selection}=c,active=el.getAttribute('aria-pressed')==='true',chain=c.chain??{x:0,widthScale:1,heightScale:1};
 const s=selection.x,disabled=el.disabled;
 c.visual.style.transform='translate('+(disabled?0:f.x+chain.x)+'px,'+(disabled?0:f.y)+'px) scale('+s*(disabled?1:chain.widthScale)+','+s*(disabled?1:chain.heightScale)+')';
 c.path.setAttribute('d',c.flower?shapes.flower.path:f.path);
 if(c.flower)c.path.setAttribute('transform','scale('+f.scale* c.body.height/100+') translate(-50 -50)');
 else c.path.removeAttribute('transform');
 c.label.style.transform='translate('+f.contentX+'px,'+f.contentY+'px) scale('+f.contentScale+')';
 c.label.style.fontVariationSettings='"wght" '+Math.min(800,f.weight+(active?20:0))+', "ROND" '+Math.min(100,f.roundness+(active?25:0));
 el.style.zIndex=String(f.priority?1000000+f.priority*1000000+c.order:active?2:1);
}
export function connectGroup(el){groups.set(el,{count:0});wake();return()=>{groups.delete(el);for(const c of controllers.values())if(c.el.parentElement===el)c.chain=null}}
export function connectButton(el,{flower=false}={}){
 const c={el,flower,visual:el.querySelector('.bg-visual'),path:el.querySelector('.bg-skin path'),label:el.querySelector('.bg-content'),selection:{x:el.getAttribute('aria-pressed')==='true'?(el.closest('.bg-chips')?1.18:1.1):1,v:0},order:0,tail:0};
 controllers.set(el,c);
 const resize=()=>{const w=el.offsetWidth,h=Number(el.dataset.height);if(!w||!h)return;if(c.body?.width===Math.max(w,h)&&c.body?.height===h)return;c.body=new SoftBody({width:Math.max(w,h),height:h,reduced:media().matches});c.visual.querySelector('svg').setAttribute('viewBox',[-Math.max(w,h)/2,-h/2,Math.max(w,h),h].join(' '));c.f=c.body.snapshot();draw(c);wake()};
 const observer=new ResizeObserver(resize);observer.observe(el);resize();
 const point=e=>{const r=el.getBoundingClientRect();c.body?.setPointer(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
 const touch=e=>e.pointerType==='touch';
 let pointer=null,blocked=false,keyboard=false;
 const listen=(n,fn)=>{el.addEventListener(n,fn);return()=>el.removeEventListener(n,fn)};
 const cancel=()=>{c.body?.cancel();c.body?.leave();pointer=null;keyboard=false;c.tail=1.4;wake()};
 const cleanup=[
 listen('pointerenter',e=>{if(el.disabled||touch(e)||pointer!==null)return;c.body?.setInput('mouse');point(e);c.order=++sequence;wake()}),
 listen('pointermove',e=>{if(el.disabled||!c.body)return;if(pointer!==null&&pointer!==e.pointerId)return;if(touch(e)&&pointer===null)return;point(e);if(c.body.yielded&&pointer!==null){blocked=true;cancel()}wake()}),
 listen('pointerleave',()=>{if(pointer===null){c.body?.leave();c.tail=1.4;wake()}}),
 listen('pointerdown',e=>{if(el.disabled||!c.body||pointer!==null||e.button!==0)return;blocked=false;pointer=e.pointerId;c.body.setInput(touch(e)?'touch':'mouse');point(e);c.body.pressDown();c.order=++sequence;try{el.setPointerCapture(e.pointerId)}catch{}wake()}),
 listen('pointerup',e=>{if(pointer!==e.pointerId)return;pointer=null;c.body?.release();if(touch(e))c.body?.leave();c.tail=1.4;wake()}),
 listen('pointercancel',()=>{blocked=true;cancel()}),listen('lostpointercapture',()=>{if(pointer!==null){blocked=true;cancel()}}),
 listen('keydown',e=>{if(el.disabled||e.repeat||![' ','Enter'].includes(e.key))return;blocked=false;keyboard=true;c.body?.leave();c.body?.pressDown();c.order=++sequence;wake()}),
 listen('keyup',e=>{if(keyboard&&[' ','Enter'].includes(e.key)){keyboard=false;c.body?.release();c.tail=1.4;wake()}}),
 listen('blur',()=>{if(keyboard)cancel()})
 ];
 const guard=e=>{if(blocked&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();blocked=false}};el.addEventListener('click',guard,true);
 const attrs=new MutationObserver(()=>{if(el.disabled)cancel();wake()});attrs.observe(el,{attributes:true,attributeFilter:['aria-pressed','disabled']});
 const mq=media(),change=()=>wake();mq.addEventListener('change',change);
 return()=>{observer.disconnect();attrs.disconnect();mq.removeEventListener('change',change);cleanup.forEach(f=>f());el.removeEventListener('click',guard,true);controllers.delete(el)};
}
