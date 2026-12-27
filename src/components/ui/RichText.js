/** Text from the lessons, where **two stars** mark a key term. */
export function RichText({ text, className }) {
  return (
    <p className={className}>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-ink">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </p>
  );
}
