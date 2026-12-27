// Flare's newest reply, word by word. flare.css moves the words: each one waits `--at` milliseconds, then rises into
// place, and a key term gets a yellow line drawn under it on the way in. The text is complete from the start, so screen
// readers get it at once, and with reduced motion nothing waits.

const STEP = 26; // ms between two words
const LONGEST = 1400; // a long answer arrives faster, not later

/** @returns {{ step: number, total: number }} ms between words, and until the last one starts */
export function pace(text) {
  const count = text.split(/\s+/).filter(Boolean).length;
  const step = Math.min(STEP, LONGEST / Math.max(count, 1));
  return { step, total: Math.round(step * count) };
}

/** Splits a line into words. A word is a list of parts, because "**lift**:" is a key term with a colon stuck to it. */
export function wordsOf(line) {
  const words = [[]];
  for (const piece of line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)) {
    const bold = /^\*\*[^*]+\*\*$/.test(piece);
    (bold ? piece.slice(2, -2) : piece).split(/\s+/).forEach((text, i) => {
      if (i > 0) words.push([]);
      if (text) words.at(-1).push(bold ? { text, bold } : { text });
    });
  }
  return words.filter((parts) => parts.length > 0);
}

function arrange(text, streamed) {
  const { step } = pace(text);
  let n = 0;
  return text.split("\n").map((line) => wordsOf(line).map((parts) => ({ parts, at: streamed ? 0 : Math.round(n++ * step) })));
}

/** `streamed`: the words arrive one by one by themselves, so none has to wait. `caret`: more is coming. */
export function Words({ text, streamed, caret }) {
  const lines = arrange(text, streamed);
  return lines.map((words, i) => (
    <p key={i}>
      {words.map(({ parts, at }, j) => (
        <Word key={j} parts={parts} at={at} space={j > 0} />
      ))}
      {caret && i === lines.length - 1 && <span aria-hidden="true" className="flare-caret" />}
    </p>
  ));
}

const Word = ({ parts, at, space }) => (
  <>
    {space && " "}
    <span className="flare-word" style={{ "--at": at }}>
      {parts.map(({ text, bold }, i) =>
        bold ? (
          <strong key={i} className="flare-key">
            {text}
          </strong>
        ) : (
          text
        ),
      )}
    </span>
  </>
);
