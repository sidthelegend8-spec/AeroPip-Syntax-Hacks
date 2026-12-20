import theAtmosphere from "./the-atmosphere";
import pressureAndWind from "./pressure-and-wind";
import moistureCloudsStability from "./moisture-clouds-stability";
import airMassesAndFronts from "./air-masses-and-fronts";
import weatherHazards from "./weather-hazards";
import readingAMetar from "./reading-a-metar";
import readingATaf from "./reading-a-taf";
import chartsAdvisoriesBriefings from "./charts-advisories-briefings";
import weatherGoNoGo from "./weather-go-no-go";
import weatherReview from "./weather-review";

const lessons = [
  theAtmosphere,
  pressureAndWind,
  moistureCloudsStability,
  airMassesAndFronts,
  weatherHazards,
  readingAMetar,
  readingATaf,
  chartsAdvisoriesBriefings,
  weatherGoNoGo,
  weatherReview,
];

export default lessons.sort((a, b) => a.order - b.order);
