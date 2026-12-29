import { Fragment } from "react";

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function renderInlineFormatted(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-fg">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded-none border border-border-muted bg-panel px-1.5 py-0.5 font-mono text-xs text-accent-hover"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

export function MarkdownContent({ source }: { source: string }) {
  const blocks = source.split(/(```[\s\S]*?```)/g);

  return (
    <div className="max-w-[68ch] space-y-5 text-sm leading-relaxed text-fg">
      {blocks.map((block, blockIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const codeBody = block
            .replace(/^```[^\n]*\n?/, "")
            .replace(/```$/, "");
          return (
            <pre
              key={blockIdx}
              className="overflow-x-auto rounded-none border border-border-muted bg-panel p-4 font-mono text-xs leading-6 text-fg"
            >
              <code>{codeBody.trimEnd()}</code>
            </pre>
          );
        }

        const lines = block.split("\n");
        const elements: React.ReactNode[] = [];
        let listItems: string[] = [];

        const flushList = (keySuffix: number) => {
          if (listItems.length === 0) return;
          elements.push(
            <ul
              key={`list-${blockIdx}-${keySuffix}`}
              className="list-disc space-y-1.5 pl-5 text-fg-muted"
            >
              {listItems.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineFormatted(item)}</li>
              ))}
            </ul>
          );
          listItems = [];
        };

        lines.forEach((rawLine, lineIdx) => {
          const line = rawLine.trim();

          if (!line) {
            flushList(lineIdx);
            return;
          }

          if (line.startsWith("- ")) {
            listItems.push(line.slice(2));
            return;
          }

          flushList(lineIdx);

          if (line.startsWith("### ")) {
            const title = line.slice(4);
            elements.push(
              <h3
                key={`h3-${blockIdx}-${lineIdx}`}
                id={slugifyHeading(title)}
                className="pt-2 text-base font-semibold text-fg"
              >
                {title}
              </h3>
            );
            return;
          }

          if (line.startsWith("## ")) {
            const title = line.slice(3);
            elements.push(
              <h2
                key={`h2-${blockIdx}-${lineIdx}`}
                id={slugifyHeading(title)}
                className="pt-3 text-xl font-semibold text-fg"
              >
                {title}
              </h2>
            );
            return;
          }

          if (line.startsWith("# ")) {
            const title = line.slice(2);
            elements.push(
              <h2
                key={`h1-${blockIdx}-${lineIdx}`}
                id={slugifyHeading(title)}
                className="text-2xl font-bold text-fg"
              >
                {title}
              </h2>
            );
            return;
          }

          elements.push(
            <p key={`p-${blockIdx}-${lineIdx}`} className="text-fg-muted">
              {renderInlineFormatted(line)}
            </p>
          );
        });

        flushList(lines.length);

        return <Fragment key={blockIdx}>{elements}</Fragment>;
      })}
    </div>
  );
}
