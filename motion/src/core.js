import { tokens } from '@bubblgum/tokens';
const v=k=>{const x=tokens['motion.'+k];return typeof x==='object'?x.value:x};
export const presets=Object.freeze({
 hover:Object.freeze({magnetism:v('hover.magnetism'),radius:v('hover.reactionRadius'),spread:v('hover.deformationSpread'),attraction:v('hover.contourAttraction'),max:v('hover.maxDisplacement'),speed:v('hover.recoverySpeed'),persistence:v('hover.elasticPersistence'),coupling:v('contentCoupling'),weight:v('hoverWeightDelta'),roundness:v('hoverRoundnessDelta')}),
 release:Object.freeze({compression:v('release.compression'),expansion:v('release.expansion'),speed:v('release.recoverySpeed'),persistence:v('release.elasticPersistence'),rise:v('release.rise'),coupling:v('release.contentCoupling'),weight:v('pressWeightDelta'),roundness:v('pressRoundnessDelta')}),
 chain:Object.freeze({gap:v('chain.gap'),transfer:v('chain.transfer'),compression:v('chain.compression'),propagation:v('chain.propagation'),rebound:v('chain.rebound'),speed:v('chain.recoverySpeed'),persistence:v('chain.elasticPersistence')}),
 morph:Object.freeze({duration:v('morph.duration'),hold:v('morph.hold'),rotation:v('morph.rotation'),overshoot:v('morph.overshoot'),pulse:v('morph.pulse'),expressiveness:v('morph.expressiveness')}),
 context:Object.freeze(Object.fromEntries(['dense','standard','navigation','decorative','organic'].map(k=>[k,v('context.'+k)]))),
 mobile:Object.freeze(Object.fromEntries(["fingerFollow","contourAttraction","deformationSpread","maxDisplacement","dragLimit","scrollYield","compression","expansion","recoverySpeed","elasticPersistence","contentCoupling"].map(k=>[k,v('mobile.'+k)]))),
 organic:Object.freeze({activity:v('organic.idleActivity'),speed:v('organic.idleSpeed')})
});
export const shapeWeights=Object.freeze(Object.fromEntries([['circle','circle'],['soft-triangle','softTriangle'],['organic','organic'],['capsule','capsule'],['cookie-4','cookie4'],['flower','flower']].map(([id,k])=>[id,v('morph.weights.'+k)])));
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function spring(s,target,k,d){s.v=(s.v+(target-s.x)*k)*d;s.x+=s.v;return s.x}
export function capsulePoints(w,h,N=120){const R=Math.min(w,h)/2,L=Math.max(0,w-2*R),P=2*L+2*Math.PI*R;return Array.from({length:N},(_,i)=>{let s=i*P/N;if(s<L/2)return[s,-R];if((s-=L/2)<Math.PI*R){let a=s/R-Math.PI/2;return[L/2+R*Math.cos(a),R*Math.sin(a)]}if((s-=Math.PI*R)<L)return[L/2-s,R];if((s-=L)<Math.PI*R){let a=s/R+Math.PI/2;return[-L/2+R*Math.cos(a),R*Math.sin(a)]}return[-L/2+s-Math.PI*R,-R]})}
export function smoothPath(p){const f=x=>+x.toFixed(3);let d='M'+p[0].map(f).join(' ');for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],e=p[(i+2)%p.length];d+='C'+[...b.map((v,k)=>v+(c[k]-a[k])/6),...c.map((v,k)=>v-(e[k]-b[k])/6),...c].map(f).join(' ')}return d+'Z'}
const state=x=>({x,v:0});
export class SoftBody {
 constructor({width=240,height=68,context='standard',reduced=false,input='mouse'}={}) {
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<height||height<=0)throw Error('Expected width >= height > 0');
 this.width=width;this.height=height;this.input=input;this.touchOrigin=null;this.yielded=false;this.intensity=presets.context[context]??1;this.reduced=reduced;
 this.points=capsulePoints(width,height).map(([x,y])=>({x,y,dx:state(0),dy:state(0)}));this.x=state(0);this.y=state(0);this.scale=state(1);this.h=0;this.press=0;this.down=false;this.releaseAge=Infinity;this.acc=0;this.pointer=null;
 }
 setPointer(x,y){this.pointer=Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null;if(this.input==='touch'&&this.down&&this.touchOrigin&&this.pointer){const dx=x-this.touchOrigin.x,dy=y-this.touchOrigin.y;if(Math.abs(dy)>presets.mobile.scrollYield&&Math.abs(dy)>Math.abs(dx)*1.2){this.cancel();this.yielded=true;}}}
 setInput(input){if(input!=='mouse'&&input!=='touch')throw Error('Unknown input');if(input!==this.input){this.cancel();this.leave();this.input=input;}}
 get profile(){const M=presets.mobile;return this.input==='touch'?{H:{...presets.hover,magnetism:M.fingerFollow,attraction:M.contourAttraction,spread:M.deformationSpread,max:M.maxDisplacement,coupling:M.contentCoupling},R:{...presets.release,compression:M.compression,expansion:M.expansion,speed:M.recoverySpeed,persistence:M.elasticPersistence,coupling:M.contentCoupling}}:{H:presets.hover,R:presets.release}}
 leave(){this.pointer=null}
 pressDown(){this.yielded=false;this.touchOrigin=this.pointer?{...this.pointer}:null;this.down=true;this.releaseAge=Infinity;this.scale.v=0}
 release(){if(this.down){this.down=false;this.releaseAge=0;this.scale.v=0;if(this.input==='touch')this.leave()}}
 cancel(){this.down=false;this.releaseAge=Infinity;this.touchOrigin=null;if(this.input==='touch')this.leave()}
 step(dt=1/60){this.acc+=clamp(Number.isFinite(dt)?dt:0,0,.1);while(this.acc>=1/60-1e-9){this.tick();this.acc=Math.max(0,this.acc-1/60)}return this.snapshot()}
 tick(){const {H,R}=this.profile,I=this.reduced?0:this.intensity,p=this.pointer;const px=p?.x??0,py=p?.y??0,r=this.height/2,L=(this.width-this.height)/2;
 const dist=Math.max(0,Math.hypot(Math.max(0,Math.abs(px)-L),py)-r),h=this.input==='touch'?(this.down&&p&&I?1:0):p&&I?clamp(1-dist/H.radius,0,1):0;
 this.h+=(h-this.h)*.15;this.press+=((this.down&&I?1:0)-this.press)*.22;
 const limitX=this.input==='touch'?presets.mobile.dragLimit:45,limitY=this.input==='touch'?presets.mobile.dragLimit:35;
 spring(this.x,clamp(px*H.magnetism*I,-limitX,limitX)*h,H.speed,H.persistence);spring(this.y,clamp(py*H.magnetism*I,-limitY,limitY)*h,H.speed,H.persistence);
 if(this.down){this.scale.x+=(1-R.compression*I-this.scale.x)*.25;this.scale.v=0}
 else if(this.releaseAge<R.rise/1000){this.scale.x+=(1+R.expansion*I-this.scale.x)*.48;this.releaseAge+=1/60}
 else{spring(this.scale,1,R.speed,R.persistence);this.releaseAge+=1/60}
 const cx=px-this.x.x,cy=py-this.y.x,N=this.points.length,perimeter=2*(this.width-this.height)+Math.PI*this.height;
 let best=0;for(let i=1;i<N;i++)if(Math.hypot(this.points[i].x-cx,this.points[i].y-cy)<Math.hypot(this.points[best].x-cx,this.points[best].y-cy))best=i;
 const q=this.points[best],fx=cx-q.x,fy=cy-q.y,len=Math.hypot(fx,fy)||1,force=Math.min(H.max*I,len*H.attraction*I)*h;
 this.points.forEach((o,i)=>{const arc=Math.min(Math.abs(i-best),N-Math.abs(i-best))*perimeter/N,fall=Math.exp(-.5*(arc/H.spread)**2);spring(o.dx,fx/len*force*fall,H.speed,H.persistence);spring(o.dy,fy/len*force*fall,H.speed,H.persistence)});
 }
 snapshot(){const {H,R}=this.profile,I=this.reduced?0:this.intensity;const z=this.reduced?1:this.scale.x;
 const points=this.points.map(p=>[p.x*z+(this.reduced?0:p.dx.x),p.y*z+(this.reduced?0:p.dy.x)]);
 const avg=k=>this.points.reduce((s,p)=>s+p[k].x,0)/this.points.length;
 return {path:smoothPath(points),x:this.reduced?0:this.x.x,y:this.reduced?0:this.y.x,scale:z,contentX:this.reduced?0:avg('dx')*H.coupling,contentY:this.reduced?0:avg('dy')*H.coupling,contentScale:1+(z-1)*R.coupling,weight:clamp(400+I*((this.input==='touch'?0:H.weight*this.h*(1-this.press))+R.weight*this.press),200,800),roundness:clamp(I*((this.input==='touch'?0:H.roundness*this.h*(1-this.press))+R.roundness*this.press),0,100),priority:this.down||this.releaseAge<.8?3:this.h>.01?2:Math.abs(z-1)>.001?1:0}}
}
export function createShuffleBag(ids=Object.keys(shapeWeights),weights=shapeWeights,random=Math.random){let bag=[],last;const enabled=[...new Set(ids)];if(!enabled.length)throw Error('At least one shape required');return {next(){if(!bag.length)bag=[...enabled];let pool=bag.length>1?bag.filter(id=>id!==last):bag;let total=pool.reduce((s,id)=>s+(weights[id]>0?weights[id]:1),0),r=clamp(random(),0,.999999999)*total;let id=pool.at(-1);for(const x of pool){r-=weights[x]>0?weights[x]:1;if(r<0){id=x;break}}bag.splice(bag.indexOf(id),1);last=id;return id},remaining(){return [...bag]}}}
export class ElasticChain {
 constructor(count,{reduced=false}={}){if(!Number.isInteger(count)||count<1)throw Error('count');this.reduced=reduced;this.items=Array.from({length:count},()=>({x:state(0),w:state(1),h:state(1)}));this.acc=0;}
 step(bodies,dt=1/60){if(bodies.length!==this.items.length)throw Error('Body count mismatch');const C=presets.chain;this.acc+=clamp(dt,0,.1);while(this.acc>=1/60-1e-9){this.acc=Math.max(0,this.acc-1/60);this.items.forEach((o,i)=>{let x=0,w=1,h=1;if(!this.reduced)bodies.forEach((b,j)=>{if(i===j)return;const dist=Math.abs(i-j),fall=C.propagation**(dist-1),energy=Math.max(0,(b.scale-1))*fall;const contact=Math.max(0,energy*(b.width??114)/2-C.gap*.25);x+=Math.sign(i-j)*contact*C.transfer;w-=contact/(b.width??114)*C.compression;h+=contact/(b.width??114)*C.compression*.55;const age=b.releaseAge??Infinity;if(age>=dist*.045&&age<.6){const t=age-dist*.045,wave=Math.sin(t/.6*Math.PI*2)*Math.exp(-t/.22)*C.rebound*fall;w+=wave;h+=wave*.7}});spring(o.x,x,C.speed,C.persistence);spring(o.w,clamp(w,.65,1.35),C.speed,C.persistence);spring(o.h,clamp(h,.65,1.35),C.speed,C.persistence)})}return this.items.map((o,i)=>({x:this.reduced?0:o.x.x,widthScale:this.reduced?1:o.w.x,heightScale:this.reduced?1:o.h.x,zIndex:bodies[i].priority??0}))}
}
