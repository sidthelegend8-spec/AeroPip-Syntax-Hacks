import { CgEnvelope, TakeoffTable, WindComponents } from "./performance";

const DRAWINGS = { "cg-envelope": CgEnvelope, "takeoff-table": TakeoffTable, "wind-components": WindComponents };

/** A drawing by the name that lessons use for it. Every drawing has an `alt` of its own. */
export function Diagram({ name, props, alt, hotspot }) {
  const Drawing = DRAWINGS[name];
  return <Drawing {...props} {...(alt && { alt })} hotspot={hotspot} />;
}
