import howAirplanesFly from "./how-airplanes-fly";
import fourForcesOfFlight from "./four-forces-of-flight";
import liftAndDrag from "./lift-and-drag";
import thrustAndWeight from "./thrust-and-weight";
import axesAndFlightControls from "./axes-and-flight-controls";
import pitchRollAndYaw from "./pitch-roll-and-yaw";
import basicFlightInstruments from "./basic-flight-instruments";
import fundamentalsReview from "./fundamentals-review";

const lessons = [
  howAirplanesFly,
  fourForcesOfFlight,
  liftAndDrag,
  thrustAndWeight,
  axesAndFlightControls,
  pitchRollAndYaw,
  basicFlightInstruments,
  fundamentalsReview,
];

export default lessons.sort((a, b) => a.order - b.order);
