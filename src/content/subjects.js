import fundamentalsLessons from "./lessons/flight-fundamentals";
import navigationLessons from "./lessons/navigation";
import airspaceLessons from "./lessons/airspace";
import weatherLessons from "./lessons/weather";
import performanceLessons from "./lessons/performance";

// Active subjects, in display order. Adding a subject later means adding a lessons folder and an
// entry here; nothing else in the app is subject-specific.
export const SUBJECT_DEFINITIONS = [
  {
    id: "flight-fundamentals",
    title: "Flight Fundamentals",
    shortTitle: "Fundamentals",
    tagline: "How airplanes fly and how pilots control them.",
    description:
      "Start with the physics of flight: the four forces, how wings make lift, the three axes and the flight controls, and the basic instruments every pilot reads.",
    outcomes: [
      "Explain lift, weight, thrust and drag and how they balance",
      "Describe angle of attack, stalls and the types of drag",
      "Use the flight controls to pitch, roll and yaw in coordinated flight",
      "Read the six basic flight instruments",
    ],
    icon: "plane",
    lessons: fundamentalsLessons,
  },
  {
    id: "navigation",
    title: "Navigation and Flight Planning",
    shortTitle: "Navigation",
    tagline: "Find your way and plan a cross-country flight.",
    description:
      "Learn how pilots find their way: latitude and longitude, aeronautical charts, course and heading, magnetic variation, wind correction, time, speed, distance and fuel.",
    outcomes: [
      "Read coordinates and the main symbols on a sectional chart",
      "Convert between true, magnetic and compass directions",
      "Correct for wind and compute groundspeed and time en route",
      "Plan fuel with legal VFR reserves",
    ],
    icon: "compass",
    lessons: navigationLessons,
  },
  {
    id: "airspace",
    title: "Airspace and Airports",
    shortTitle: "Airspace",
    tagline: "Know where you can fly and how to arrive.",
    description:
      "Learn how the sky is divided and how airports work: the six airspace classes, special use airspace and TFRs, VFR weather minimums, runway markings, signs and lights, the traffic pattern, and flying at towered and non-towered airports.",
    outcomes: [
      "Tell the airspace classes apart and know what each needs to enter",
      "Find special use airspace and TFRs before a flight",
      "Apply the basic VFR weather minimums in each class",
      "Read runway markings, airport signs and lights, and fly the traffic pattern",
    ],
    icon: "layers",
    lessons: airspaceLessons,
  },
  {
    id: "weather",
    title: "Aviation Weather",
    shortTitle: "Weather",
    tagline: "Read the sky before you fly.",
    description:
      "Learn how weather works and how pilots read it: the atmosphere, pressure and wind, clouds and stability, air masses and fronts, weather hazards, METARs and TAFs, charts, advisories and briefings, and the go or no-go decision.",
    outcomes: [
      "Explain how pressure, temperature and moisture make wind, clouds and fronts",
      "Recognize thunderstorms, icing, fog, turbulence and wind shear, and how to avoid them",
      "Decode a METAR and a TAF and find the flight category",
      "Use briefings, advisories and personal minimums to make a go or no-go decision",
    ],
    icon: "cloud-sun",
    lessons: weatherLessons,
  },
  {
    id: "performance",
    title: "Performance and Weight and Balance",
    shortTitle: "Performance",
    tagline: "Load it right, know your numbers.",
    description:
      "Learn to load an airplane within its limits and check its performance before you fly: weight and balance, the CG envelope, shifting and burning weight, density altitude, takeoff and landing distances, wind components, climb, cruise and range.",
    outcomes: [
      "Fill in a load sheet and check the weight and CG for takeoff and landing",
      "Work out pressure altitude and density altitude from the field conditions",
      "Read takeoff and landing tables and correct them for wind, weight and runway",
      "Find headwind and crosswind components and make a performance go or no-go call",
    ],
    icon: "scale",
    lessons: performanceLessons,
  },
];
