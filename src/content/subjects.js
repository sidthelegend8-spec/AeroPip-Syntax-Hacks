import fundamentalsLessons from "./lessons/flight-fundamentals";
import navigationLessons from "./lessons/navigation";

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
];
