// Renders lesson text. The only markup supported is **bold** for key terms.

export function RichText({ text, as: Tag = "p", className = "" }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <Tag className={className}>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold text-navy">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        ),
      )}
    </Tag>
  );
}

export function plainText(text) {
  return text.replace(/\*\*/g, "");
}
