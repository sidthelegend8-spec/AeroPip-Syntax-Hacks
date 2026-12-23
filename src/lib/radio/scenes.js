/*
 * Where the airplane is for each call. North is up. Positions are for the small sketch only, not to scale.
 * Cedar Valley: Runway 4 and Runway 13 cross, and Taxiway Alpha runs beside Runway 4 and crosses Runway 13.
 * Birch Point: one runway, 18, with left traffic, so its pattern is on the east side.
 */
const rad = (deg) => (deg * Math.PI) / 180;
const round = (n) => Math.round(n * 10) / 10;

/** A point `along` a line at `heading` from (x, y), then `right` of it. */
export function offset([x, y], heading, along, right = 0) {
  const a = rad(heading);
  return [round(x + along * Math.sin(a) + right * Math.cos(a)), round(y - along * Math.cos(a) + right * Math.sin(a))];
}

export const CDV = { center: [172, 110], heading: 40, half: 68, alpha: 30, crossAt: -14, pattern: 60 };
export const BCH = { center: [160, 108], half: 62, pattern: 74 };

const cdv = (along, right) => offset(CDV.center, CDV.heading, along, right);

export const SCENES = {
  "cdv-ramp": { airport: "cdv", at: cdv(52, 56), heading: 220, alt: "Your airplane is parked at the flight school ramp." },
  "cdv-hold13": { airport: "cdv", at: cdv(8, 30), heading: 220, alt: "Your airplane is on Taxiway Alpha, stopped before Runway 13." },
  "cdv-hold4": { airport: "cdv", at: cdv(-60, 25), heading: 310, alt: "Your airplane is holding short of Runway 4." },
  "cdv-lined-up": { airport: "cdv", at: cdv(-54, 0), heading: 40, alt: "Your airplane is lined up on Runway 4." },
  "cdv-climb": { airport: "cdv", at: cdv(90, 0), heading: 40, alt: "Your airplane is climbing away from Runway 4." },
  "cdv-inbound": { airport: "cdv", at: [52, 26], heading: 180, alt: "Your airplane is north of the airport, flying toward it." },
  "cdv-downwind": { airport: "cdv", at: cdv(0, -CDV.pattern), heading: 220, alt: "Your airplane is on the left downwind for Runway 4." },
  "cdv-final": { airport: "cdv", at: cdv(-90, 0), heading: 40, alt: "Your airplane is on final for Runway 4." },
  "cdv-rollout": { airport: "cdv", at: cdv(40, 0), heading: 40, alt: "Your airplane has landed and is slowing down on Runway 4." },
  "cdv-clear": { airport: "cdv", at: cdv(50, 26), heading: 130, alt: "Your airplane is clear of Runway 4, on Taxiway Alpha." },
  "bch-inbound": { airport: "bch", at: [234, 192], heading: 360, alt: "Your airplane is south of the airport, flying toward it." },
  "bch-downwind": { airport: "bch", at: [234, 108], heading: 360, alt: "Your airplane is on the left downwind for Runway 18." },
  "bch-base": { airport: "bch", at: [200, 22], heading: 270, alt: "Your airplane is on left base for Runway 18." },
  "bch-final": { airport: "bch", at: [160, 26], heading: 180, alt: "Your airplane is on final for Runway 18." },
  "bch-short-final": { airport: "bch", at: [160, 40], heading: 180, alt: "Your airplane is close to Runway 18, about to land." },
  "bch-clear": { airport: "bch", at: [134, 150], heading: 270, alt: "Your airplane is clear of Runway 18." },
};
