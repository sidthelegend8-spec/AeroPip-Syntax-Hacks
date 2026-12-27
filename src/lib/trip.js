import { loadSheet } from "@/lib/performance/example-airplane";

// The sums behind "Load the airplane". A plan is { seats: { [person id]: "front" | "rear" }, baggage, fuel }.

export const FRONT_SEATS = 2;

export const startOf = (trip) => ({ seats: Object.fromEntries(trip.people.map((p) => [p.id, p.seat])), baggage: trip.baggage.start, fuel: trip.fuel.start });

/** Moves someone to the other row. The pilot stays in front, and with both front seats taken two people swap. */
export function movePerson(trip, plan, id) {
  const person = trip.people.find((p) => p.id === id);
  if (person.pilot) return plan;
  const to = plan.seats[id] === "front" ? "rear" : "front";
  const seats = { ...plan.seats, [id]: to };
  const inFront = trip.people.filter((p) => seats[p.id] === "front");
  if (inFront.length > FRONT_SEATS) seats[inFront.find((p) => !p.pilot && p.id !== id).id] = "rear";
  return { ...plan, seats };
}

const weightIn = (trip, plan, seat) => trip.people.filter((p) => plan.seats[p.id] === seat).reduce((sum, p) => sum + p.lb, 0);

const PROBLEMS = { "over-weight": "heavy", "aft-of-limit": "aft", "forward-of-limit": "forward" };

function balanceWith(trip, plan, fuelGal) {
  const sheet = loadSheet({ front: weightIn(trip, plan, "front"), rear: weightIn(trip, plan, "rear"), baggage: plan.baggage, fuelGal });
  return { weightLb: sheet.totalWeightLb, cgIn: sheet.cgIn, problems: sheet.problems.map((p) => PROBLEMS[p] ?? p) };
}

/** `short` names what the flight needs more of. */
export function checkTrip(trip, plan) {
  const takeoff = balanceWith(trip, plan, plan.fuel);
  const landing = balanceWith(trip, plan, Math.max(0, plan.fuel - trip.fuel.burn));
  const short = ["baggage", "fuel"].filter((what) => plan[what] < trip[what].need);
  return { takeoff, landing, short, ready: [...takeoff.problems, ...landing.problems, ...short].length === 0 };
}
