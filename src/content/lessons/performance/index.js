import whyWeightAndBalance from "./why-weight-and-balance";
import weightAndBalanceTerms from "./weight-and-balance-terms";
import computingWeightAndCg from "./computing-weight-and-cg";
import changingTheLoad from "./changing-the-load";
import densityAltitude from "./density-altitude";
import takeoffLandingPerformance from "./takeoff-landing-performance";
import windComponents from "./wind-components";
import climbCruiseRange from "./climb-cruise-range";
import preflightPerformancePractice from "./preflight-performance-practice";
import performanceReview from "./performance-review";

const lessons = [
  whyWeightAndBalance,
  weightAndBalanceTerms,
  computingWeightAndCg,
  changingTheLoad,
  densityAltitude,
  takeoffLandingPerformance,
  windComponents,
  climbCruiseRange,
  preflightPerformancePractice,
  performanceReview,
];

export default lessons.sort((a, b) => a.order - b.order);
