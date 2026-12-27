/*
 * Three flights to load in the made-up example trainer. Each starts out wrong in its own way: too heavy, tail-heavy and
 * nose-heavy. `fuel.need` is what the flight must take off with, and `fuel.burn` is what it uses on the way, because the
 * balance has to be right at both ends. `answer` is one way to do it: the tests check that it works.
 */
export const TRIPS = [
  {
    id: "lake",
    title: "Weekend at the lake",
    problem: "Too heavy",
    story: "Two adults, two children, all the bags and full tanks. Everyone is looking forward to it, and it all fits in the cabin.",
    people: [
      { id: "you", name: "You", lb: 180, seat: "front", pilot: true },
      { id: "sam", name: "Sam", lb: 160, seat: "front" },
      { id: "mia", name: "Mia", lb: 95, seat: "rear" },
      { id: "leo", name: "Leo", lb: 75, seat: "rear" },
    ],
    baggage: { start: 110, need: 30 },
    fuel: { start: 50, need: 30, burn: 20 },
    hint: "The people have to come, so look at the bags and the fuel. How much fuel does this flight really need?",
    lesson: "The example trainer can't carry full seats, full bags and full tanks at once. Many real trainers can't either, so you choose what stays behind.",
    answer: { people: {}, baggage: 60, fuel: 30 },
  },
  {
    id: "friends",
    title: "Two friends in the back",
    problem: "Tail-heavy",
    story: "Your two friends want to sit together in the back, with their climbing gear behind them. The weight is fine.",
    people: [
      { id: "you", name: "You", lb: 150, seat: "front", pilot: true },
      { id: "ana", name: "Ana", lb: 185, seat: "rear" },
      { id: "ben", name: "Ben", lb: 185, seat: "rear" },
    ],
    baggage: { start: 110, need: 70 },
    fuel: { start: 20, need: 20, burn: 12 },
    hint: "Everything heavy is behind the wing. Tap a person to change their seat.",
    lesson: "With too much weight in the back, the nose is hard to push down and a stall may be impossible to recover from. Moving one person did more than leaving bags behind.",
    answer: { people: { ana: "front" }, baggage: 110, fuel: 20 },
  },
  {
    id: "coast",
    title: "Long flight to the coast",
    problem: "Nose-heavy",
    story: "Just you and a tall friend up front, almost no bags, and a lot of fuel for a long way.",
    people: [
      { id: "you", name: "You", lb: 220, seat: "front", pilot: true },
      { id: "max", name: "Max", lb: 230, seat: "front" },
    ],
    baggage: { start: 10, need: 10, spare: 60 },
    fuel: { start: 48, need: 40, burn: 30 },
    hint: "The balance point has to move back. What could you put behind the wing? Check the landing too: the fuel will be gone by then.",
    lesson: "Up front, weight makes the nose heavy, and raising it to land takes more pull. Weight in the back seats or the bags brings the balance point back.",
    answer: { people: { max: "rear" }, baggage: 10, fuel: 40 },
  },
];
