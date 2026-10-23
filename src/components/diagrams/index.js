import { Airfoil, DragCurve } from "./aero";
import { AircraftSide, AircraftTop, Axes, BankDiagram, FourForces } from "./airplane";
import {
  Altimeter,
  AirspeedIndicator,
  AttitudeIndicator,
  HeadingIndicator,
  InstrumentPanel,
  TurnCoordinator,
  VerticalSpeedIndicator,
} from "./instruments";
import { ChartExcerpt, CompassRose, GlobeGrid, RouteMap, WindTriangle } from "./navigation";

// Maps registry names (src/content/visuals.js) to components.
export const DIAGRAMS = {
  airfoil: Airfoil,
  "aircraft-side": AircraftSide,
  "aircraft-top": AircraftTop,
  "four-forces": FourForces,
  axes: Axes,
  "bank-diagram": BankDiagram,
  "drag-curve": DragCurve,
  "instrument-panel": InstrumentPanel,
  "airspeed-indicator": AirspeedIndicator,
  "attitude-indicator": AttitudeIndicator,
  altimeter: Altimeter,
  "turn-coordinator": TurnCoordinator,
  "heading-indicator": HeadingIndicator,
  "vertical-speed-indicator": VerticalSpeedIndicator,
  "compass-rose": CompassRose,
  "globe-grid": GlobeGrid,
  "chart-excerpt": ChartExcerpt,
  "wind-triangle": WindTriangle,
  "route-map": RouteMap,
};

export function Diagram({ name, props = {}, alt, hotspot, className }) {
  const Component = DIAGRAMS[name];
  if (!Component) {
    if (process.env.NODE_ENV !== "production") console.warn(`Unknown diagram: ${name}`);
    return null;
  }
  const content = <Component {...props} alt={alt} hotspot={hotspot} />;
  return className ? <div className={className}>{content}</div> : content;
}
