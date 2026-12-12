// Node resolves the UMD build. Vite resolves the named ESM exports.
import * as module from "flubber";
export const interpolate = (Reflect.get(module, "default") ?? module)
  .interpolate;
