import { Fragment, type ReactNode } from 'react';


interface RichTextProps {
  text: string;
  className?: string;
};

export function RichText({ text, className }: RichTextProps): ReactNode {
  const parts = text.split(/(`[^`]+`)/g);

  return (
    <span className={className}>
      {parts.map((part, i) =>
        part.length > 2 && part.startsWith('`') && part.endsWith('`') ? (
          <code key={i} className="inline-code">
            {part.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </span>
  );
};
