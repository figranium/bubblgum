// Jelly.js is a canvas renderer with its own animation loop. Keep it isolated from the SVG interaction engine.
// Pass the actual upstream Jelly constructor (browser global or installed package export).
export function createJellyCanvas(Jelly,canvas,options){if(typeof Jelly!=='function')throw new TypeError('Expected Jelly.js constructor');return new Jelly(canvas,options.map(o=>({pointsNumber:120,intensity:.78,fastness:.12,...o})))}
