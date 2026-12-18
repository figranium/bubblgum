// Flubber exposes named exports to bundlers and a UMD default to Node.
import * as flubberModule from 'flubber';
const flubber = Reflect.get(flubberModule, 'default') ?? flubberModule;
import { shapes, organicPath } from '@bubblgum/shapes';
import { presets, shapeWeights, createShuffleBag, clamp } from './core.js';
export function createMorph(from,to,{maxSegmentLength=2}={}){return flubber.interpolate(from,to,{maxSegmentLength})}
export class MorphLoader{
 constructor({ids=Object.keys(shapeWeights),random=Math.random,reduced=false,settings={}}={}){for(const id of ids)if(!shapes[id])throw Error('Unknown shape: '+id);this.bag=createShuffleBag(ids,shapeWeights,random);this.settings={...presets.morph,...settings};this.reduced=reduced;this.from=this.bag.next();this.to=this.bag.next();this.elapsed=0;this.angle=0;this.interpolator=createMorph(shapes[this.from].path,shapes[this.to].path)}
 step(dt){const s=this.settings;if(this.reduced)return {path:shapes[this.from].path,rotation:0,scale:1,opacity:1};dt=clamp(dt,0,.1);this.elapsed+=dt*1000;this.angle=(this.angle+s.rotation*dt)%360;
 while(this.elapsed>=s.duration+s.hold){this.elapsed-=s.duration+s.hold;this.from=this.to;this.to=this.bag.next();this.interpolator=createMorph(shapes[this.from].path,shapes[this.to].path)}
 const t=clamp(this.elapsed/Math.max(1,s.duration),0,1),e=t+(t*t*(3-2*t)-t)*s.expressiveness,envelope=Math.sin(Math.PI*t);return {path:t===1?shapes[this.to].path:this.interpolator(e),rotation:this.angle,scale:1+s.pulse*envelope+s.overshoot*Math.sin(t*Math.PI*2)*envelope,opacity:1}}
}
export function organicFrame({time=0,x=0,y=0,press=0,reduced=false}={}){return reduced?organicPath():organicPath({x,y,press,phase:time*presets.organic.speed,activity:presets.organic.activity})}
