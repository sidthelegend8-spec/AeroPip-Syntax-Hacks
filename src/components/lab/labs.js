import { Layers, Map as MapIcon, RadioTower, Scale, Wind, Windsock } from "@/components/icons";

// The six interactive labs, in one place for every menu and list. Each has an app page at
// /tools/<slug> and a public page at /lab/<slug>.
export const LABS = [
  { slug: "four-forces", title: "Four forces lab", short: "Power, angle of attack and the four forces", icon: Wind },
  { slug: "route-planner", title: "Route planner", short: "Course, wind, time and fuel for a practice leg", icon: MapIcon },
  { slug: "airspace-explorer", title: "Airspace explorer", short: "Airspace classes, entry rules and VFR minimums", icon: Layers },
  { slug: "metar-decoder", title: "METAR decoder", short: "Read an airport weather report group by group", icon: Windsock },
  { slug: "load-and-balance-lab", title: "Load and balance lab", short: "Weight, CG and density altitude", icon: Scale },
  { slug: "radio-practice", title: "Radio practice", short: "Build and check calls to ground and tower", icon: RadioTower },
];
