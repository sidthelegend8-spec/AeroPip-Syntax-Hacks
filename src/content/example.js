/** One real call from our test, for the pages that explain how marking works. `heard` is word for word what the speech model wrote. */
export const EXAMPLE_CALL = {
  tower: { text: "Skyhawk Four Two Bravo, Runway four, cleared to land.", clip: "/radio/t-land.mp3" },
  pilot: { text: "Runway four, cleared to land, Skyhawk Four Two Bravo.", clip: "/radio/call-landing-land.mp3" },
  heard: "Runway 4 clear to land skyhook 42 bravo",
  marks: [
    ["Runway four", "The right runway."],
    ["cleared to land", "Read back in full."],
    ["Skyhawk Four Two Bravo", "The tower knows it was you."],
  ],
};
