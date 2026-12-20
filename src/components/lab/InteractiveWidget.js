"use client";

import { AirspaceExplorer } from "./AirspaceExplorer";
import { FourForcesExplorer } from "./FourForcesExplorer";
import { LoadAndBalanceLab } from "./LoadAndBalanceLab";
import { MetarDecoder } from "./MetarDecoder";
import { RoutePlanner } from "./RoutePlanner";

const WIDGETS = {
  "four-forces": FourForcesExplorer,
  "route-planner": RoutePlanner,
  "airspace-explorer": AirspaceExplorer,
  "metar-decoder": MetarDecoder,
  "load-and-balance-lab": LoadAndBalanceLab,
};

export function InteractiveWidget({ widget }) {
  const Widget = WIDGETS[widget];
  return Widget ? <Widget /> : null;
}
