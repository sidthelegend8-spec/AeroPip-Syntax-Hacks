import { describe, expect, it } from "vitest";
import { TRIPS } from "@/content/trips";
import { FRONT_SEATS, checkTrip, movePerson, startOf } from "../trip";

const answerOf = (trip) => {
  const plan = startOf(trip);
  return { seats: { ...plan.seats, ...trip.answer.people }, baggage: trip.answer.baggage, fuel: trip.answer.fuel };
};

describe.each(TRIPS.map((t) => [t.title, t]))("%s", (_, trip) => {
  it("starts out wrong, and only in the way it says", () => {
    const { ready, takeoff, landing } = checkTrip(trip, startOf(trip));
    const wrong = [...takeoff.problems, ...landing.problems];
    expect(ready).toBe(false);
    expect(new Set(wrong)).toEqual(new Set([{ "Too heavy": "heavy", "Tail-heavy": "aft", "Nose-heavy": "forward" }[trip.problem]]));
  });
  it("can be solved, at takeoff and at landing", () => {
    expect(checkTrip(trip, answerOf(trip))).toMatchObject({ ready: true, takeoff: { problems: [] }, landing: { problems: [] }, short: [] });
  });
  it("can't be solved by leaving with too little fuel", () => {
    const check = checkTrip(trip, { ...answerOf(trip), fuel: trip.fuel.need - 1 });
    expect(check.ready).toBe(false);
    expect(check.short).toEqual(["fuel"]);
  });
  it("burns less fuel than it takes along", () => expect(trip.fuel.burn).toBeLessThan(trip.fuel.need));
});

describe("seats", () => {
  const [lake, friends] = TRIPS;
  it("has two in front, and the pilot stays there", () => {
    expect(FRONT_SEATS).toBe(2);
    expect(movePerson(friends, startOf(friends), "you").seats.you).toBe("front");
    const one = movePerson(friends, startOf(friends), "ana");
    expect(one.seats).toMatchObject({ ana: "front", ben: "rear" });
  });
  it("swaps with the person in front when both front seats are taken", () => {
    const plan = movePerson(lake, startOf(lake), "mia");
    expect(plan.seats).toMatchObject({ you: "front", mia: "front", sam: "rear", leo: "rear" });
  });
  it("moves back too", () => {
    const [, , coast] = TRIPS;
    expect(movePerson(coast, startOf(coast), "max").seats.max).toBe("rear");
  });
});
