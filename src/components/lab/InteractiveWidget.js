"use client";

import { AirspaceExplorer } from "./AirspaceExplorer";
import { FourForcesExplorer } from "./FourForcesExplorer";
import { LoadAndBalanceLab } from "./LoadAndBalanceLab";
import { MetarDecoder } from "./MetarDecoder";
import { RadioPractice } from "./RadioPractice";
import { RoutePlanner } from "./RoutePlanner";

const WIDGETS = {
  "four-forces": FourForcesExplorer,
  "route-planner": RoutePlanner,
  "airspace-explorer": AirspaceExplorer,
  "metar-decoder": MetarDecoder,
  "load-and-balance-lab": LoadAndBalanceLab,
  "radio-practice": RadioPractice,
};

export function InteractiveWidget({ widget }) {
  const Widget = WIDGETS[widget];
  return Widget ? <Widget /> : null;
}
