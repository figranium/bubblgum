export type ShapeName = "circle" | "soft-triangle" | "organic" | "capsule" | "cookie-4" | "flower";
export interface Shape { readonly label: string; readonly path: string; readonly viewBox: "0 0 100 100"; }
export declare const shapes: Readonly<Record<ShapeName, Shape>>;
export default shapes;

export interface OrganicOptions { x?: number; y?: number; press?: number; phase?: number; activity?: number; }
export declare function organicPath(options?: OrganicOptions): string;
export declare const organicViewBox: "0 0 100 100";
