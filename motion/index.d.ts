export type InputMode='mouse'|'touch';
export type Context='dense'|'standard'|'navigation'|'decorative'|'organic';
export interface BodyFrame {path:string;x:number;y:number;scale:number;contentX:number;contentY:number;contentScale:number;weight:number;roundness:number;priority:number}
export declare const presets: Readonly<Record<string,Readonly<Record<string,number>>>>;
export declare const shapeWeights: Readonly<Record<string,number>>;
export declare class SoftBody {constructor(options?:{width?:number;height?:number;context?:Context;reduced?:boolean;input?:InputMode});width:number;height:number;reduced:boolean;releaseAge:number;input:InputMode;yielded:boolean;setInput(input:InputMode):void;setPointer(x:number,y:number):void;leave():void;pressDown():void;release():void;cancel():void;step(dt?:number):BodyFrame;snapshot():BodyFrame}
export declare function createShuffleBag(ids?:string[],weights?:Record<string,number>,random?:()=>number):{next():string;remaining():string[]};
export declare class ElasticChain {constructor(count:number,options?:{reduced?:boolean});step(bodies:(Pick<BodyFrame,'scale'|'priority'>&{width?:number;releaseAge?:number})[],dt?:number):{x:number;widthScale:number;heightScale:number;zIndex:number}[]}
export declare function createMorph(from:string,to:string,options?:{maxSegmentLength?:number}):(t:number)=>string;
export declare class MorphLoader {constructor(options?:{ids?:string[];random?:()=>number;reduced?:boolean;settings?:Record<string,number>});step(dt:number):{path:string;rotation:number;scale:number;opacity:number}}
export declare function organicFrame(options?:{time?:number;x?:number;y?:number;press?:number;reduced?:boolean}):string;
export declare function createJellyCanvas(Jelly:new(canvas:HTMLCanvasElement,options:object[])=>unknown,canvas:HTMLCanvasElement,options:object[]):unknown;
