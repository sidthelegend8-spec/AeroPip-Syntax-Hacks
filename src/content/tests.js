/*
 * What we measured, for the "How it works" page and the README. All voices in these tests are computer voices (Kokoro).
 * Models: 52 calls in cockpit noise, on one core of a desktop computer. Limits and rules were set on these same
 * recordings, so expect real voices to do worse.
 */
export const MODELS = [
  { name: "Moonshine Base", megabytes: 64, right: 49, seconds: 0.6, chosen: true },
  { name: "Moonshine Tiny", megabytes: 31, right: 39, seconds: 0.3 },
  { name: "Whisper Base", megabytes: 76, right: 51, seconds: 2.3 },
  { name: "Whisper Tiny", megabytes: 42, right: 47, seconds: 1.7 },
];
export const MODEL_CALLS = 52;

/** The chosen model, on three sets of 52 calls from 24 voices. Half of the calls have a real mistake in them. */
export const RESULTS = [
  { sound: "Clear", right: 155, asked: 1, wrong: 0 },
  { sound: "Cockpit noise", right: 122, asked: 34, wrong: 0 },
];
export const RESULT_CALLS = 156;
