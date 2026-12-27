// A recording as the speech model wants it: one channel, 16,000 numbers a second.

export const RATE = 16_000;
const SHORTEST = RATE * 0.3;
const WINDOW = RATE * 0.05;
const SILENT = 0.004; // anything below is no voice
const FAINT = 0.05; // the same, as a share of the loudest part
const PAUSE = RATE * 0.3;

export function toMono(channels) {
  if (channels.length === 1) return channels[0];
  return channels[0].map((_, i) => channels.reduce((sum, c) => sum + c[i], 0) / channels.length);
}

/** How loud each twentieth of a second is. */
function loudness(sound) {
  const windows = [];
  for (let from = 0; from + WINDOW <= sound.length; from += WINDOW) {
    let power = 0;
    for (let i = from; i < from + WINDOW; i++) power += sound[i] ** 2;
    windows.push(Math.sqrt(power / WINDOW));
  }
  return windows;
}

export const isQuiet = (sound) => sound.length < SHORTEST || !loudness(sound).some((loud) => loud > SILENT);

/**
 * Cuts the quiet off both ends and leaves the same short pause there every time. The model needs one: when a word
 * starts right away it makes up a number in front of it or loses the word, and after a long quiet it may hear nothing.
 */
export function frame(sound) {
  const windows = loudness(sound);
  const floor = Math.max(SILENT, FAINT * windows.reduce((a, b) => Math.max(a, b), 0));
  const first = windows.findIndex((loud) => loud > floor);
  if (first < 0) return sound;
  const from = first * WINDOW - PAUSE;
  const to = (windows.findLastIndex((loud) => loud > floor) + 1) * WINDOW + PAUSE;
  const framed = new Float32Array(to - from);
  framed.set(sound.subarray(Math.max(0, from), to), Math.max(0, -from));
  return framed;
}

/** Decodes any audio the browser can play, at the model's speed. */
export async function decode(buffer) {
  const audio = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(buffer);
  return toMono(Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i)));
}

export async function readClip(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`status ${response.status}`);
  return decode(await response.arrayBuffer());
}
