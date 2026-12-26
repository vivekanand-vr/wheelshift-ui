import { exampleOf, partsOf } from "../utils";

/** A text with its placeholders marked, or filled with examples */
export function TemplateText({
  content,
  filled,
}: {
  content: string;
  filled?: boolean;
}) {
  return (
    <p className="text-sm break-words whitespace-pre-wrap">
      {partsOf(content).map(({ text, variable }, index) =>
        !variable ? (
          text
        ) : filled ? (
          <span key={index}>{exampleOf(variable)}</span>
        ) : (
          <mark
            key={index}
            className="bg-info-soft text-info rounded-sm px-1 font-mono text-xs"
          >
            {text}
          </mark>
        )
      )}
    </p>
  );
}

/** The message as somebody would receive it */
export function TemplatePreview({
  subject,
  content,
}: {
  subject?: string;
  content: string;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold">Preview with example data</h3>
      <div className="bg-muted/60 space-y-1 rounded-lg border p-4">
        {subject && <p className="text-sm font-semibold">{subject}</p>}
        <TemplateText content={content} filled />
      </div>
    </section>
  );
}
