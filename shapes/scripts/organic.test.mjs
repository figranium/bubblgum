import { test } from 'node:test';
import assert from 'node:assert/strict';
import { organicPath, shapes } from '../index.js';
function stats(d) {
 const p=[...d.matchAll(/(?:M|C)([^MCZ]+)/g)].slice(0,120).map(m=>m[1].trim().split(/\s+/).map(Number).slice(-2));
 let a=0,x=0,y=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],z=u[0]*v[1]-v[0]*u[1];a+=z;x+=(u[0]+v[0])*z;y+=(u[1]+v[1])*z;}return {area:a/2,x:x/(3*a),y:y/(3*a)};
}
test('exact resting shape',()=>assert.equal(organicPath(),shapes.organic.path));
test('continuous closed compatible paths, stable area and centroid',()=>{
 const base=stats(organicPath());
 for(let i=0;i<80;i++){const d=organicPath({x:Math.cos(i),y:Math.sin(i),press:i/79,activity:1,phase:i/8});
 assert.equal((d.match(/C/g)||[]).length,120);assert.ok(d.endsWith('Z'));assert.ok(!/NaN|Infinity/.test(d));
 const s=stats(d);assert.ok(Math.abs(s.area/base.area-1)<.001);assert.ok(Math.hypot(s.x-base.x,s.y-base.y)<.01);}
});
test('invalid inputs do not poison geometry',()=>assert.equal(organicPath({x:NaN,y:Infinity,press:NaN}),organicPath()));
