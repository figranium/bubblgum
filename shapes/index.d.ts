export type ShapeName = "circle" | "soft-triangle" | "organic" | "capsule" | "cookie-4" | "flower";
export interface Shape { readonly label: string; readonly path: string; readonly viewBox: "0 0 100 100"; }
export declare const shapes: Readonly<Record<ShapeName, Shape>>;
export default shapes;
