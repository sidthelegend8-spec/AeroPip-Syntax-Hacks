import introToNavigation from "./intro-to-navigation";
import latitudeAndLongitude from "./latitude-and-longitude";
import readingAeronauticalCharts from "./reading-aeronautical-charts";
import headingTrackAndCourse from "./heading-track-and-course";
import variationAndDeviation from "./variation-and-deviation";
import windCorrection from "./wind-correction";
import distanceSpeedAndTime from "./distance-speed-and-time";
import fuelPlanning from "./fuel-planning";
import routePlanningPractice from "./route-planning-practice";
import navigationReview from "./navigation-review";

const lessons = [
  introToNavigation,
  latitudeAndLongitude,
  readingAeronauticalCharts,
  headingTrackAndCourse,
  variationAndDeviation,
  windCorrection,
  distanceSpeedAndTime,
  fuelPlanning,
  routePlanningPractice,
  navigationReview,
];

export default lessons.sort((a, b) => a.order - b.order);
