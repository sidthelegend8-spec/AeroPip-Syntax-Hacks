import { checkCall } from "./check";

const FRESH = { sent: [], tries: 0, shown: false, result: null };

export const startMission = () => ({ index: 0, log: [], done: false, ...FRESH });

/** One step of a mission. Pure, so the whole lab can be tested without a screen. */
export function missionStep(mission, state, action) {
  const exchange = mission.exchanges[state.index];
  const finished = Boolean(state.result?.passed);
  const check = (said) => ({ ...checkCall(exchange, said), said });

  switch (action.type) {
    case "tap": {
      if (finished) return state;
      if (state.sent.includes(action.id)) return { ...state, sent: state.sent.filter((id) => id !== action.id) };
      const isSilent = (id) => Boolean(exchange.phrases.find((p) => p.id === id)?.silent);
      const kept = isSilent(action.id) ? [] : state.sent.filter((id) => !isSilent(id));
      return { ...state, sent: [...kept, action.id] };
    }
    case "say": // the whole call at once, from the voice model
      return finished ? state : { ...state, sent: action.ids };
    case "clear":
      return finished ? state : { ...state, sent: [] };
    case "transmit":
      if (finished || state.sent.length === 0) return state;
      return { ...state, tries: state.tries + 1, result: check(state.sent) };
    case "undo": // the voice model misheard, so this try doesn't count
      return finished || !state.result ? state : { ...state, sent: [], tries: state.tries - 1, result: null };
    case "show":
      if (finished) return state;
      return { ...state, sent: exchange.model, shown: true, result: check(exchange.model) };
    case "next": {
      if (!finished) return state;
      const log = [...state.log, { id: exchange.id, tries: state.tries, shown: state.shown }];
      if (state.index === mission.exchanges.length - 1) return { ...state, log, done: true };
      return { ...state, ...FRESH, index: state.index + 1, log };
    }
    case "restart":
      return startMission();
    default:
      return state;
  }
}

export function triesLabel({ tries, shown }) {
  if (shown) return "Answer shown";
  return tries === 1 ? "First try" : `${tries} tries`;
}
