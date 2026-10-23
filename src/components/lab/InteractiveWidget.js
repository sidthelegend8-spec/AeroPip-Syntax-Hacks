"use client";

import { FourForcesExplorer } from "./FourForcesExplorer";
import { RoutePlanner } from "./RoutePlanner";

const WIDGETS = {
  "four-forces": FourForcesExplorer,
  "route-planner": RoutePlanner,
};

export function InteractiveWidget({ widget }) {
  const Widget = WIDGETS[widget];
  return Widget ? <Widget /> : null;
}
