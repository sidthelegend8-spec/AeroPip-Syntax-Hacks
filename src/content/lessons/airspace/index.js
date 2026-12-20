import nationalAirspaceSystem from "./national-airspace-system";
import classABC from "./class-a-b-c";
import classDEG from "./class-d-e-g";
import specialUseAirspace from "./special-use-airspace";
import vfrWeatherMinimums from "./vfr-weather-minimums";
import runwaysAndMarkings from "./runways-and-markings";
import airportSignsAndLighting from "./airport-signs-and-lighting";
import trafficPattern from "./traffic-pattern";
import toweredAndNontowered from "./towered-and-nontowered";
import airspaceReview from "./airspace-review";

const lessons = [
  nationalAirspaceSystem,
  classABC,
  classDEG,
  specialUseAirspace,
  vfrWeatherMinimums,
  runwaysAndMarkings,
  airportSignsAndLighting,
  trafficPattern,
  toweredAndNontowered,
  airspaceReview,
];

export default lessons.sort((a, b) => a.order - b.order);
