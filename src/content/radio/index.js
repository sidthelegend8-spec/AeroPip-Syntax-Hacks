export { LINES } from "./lines";
export { MISSIONS } from "./missions";

/** Everything that can be heard in a mission, so its page only carries those lines. */
export function lineIdsOf(mission) {
  const ids = mission.exchanges.flatMap(({ hear, success, needs, wrong }) => [...hear, success, ...[...needs, ...wrong].map((part) => part.reply)]);
  return [...new Set(ids.filter(Boolean))];
}
