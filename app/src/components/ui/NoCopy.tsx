import { useRef, type ReactNode } from 'react';


interface NoCopyProps {
  children: ReactNode;
  className?: string;
};

export default function NoCopy({ children, className = '' }: NoCopyProps) {
  const ref = useRef<HTMLDivElement>(null);
  const block = (e: React.ClipboardEvent | React.MouseEvent) => e.preventDefault();

  return (
    <div
      ref={ref}
      className={`no-copy ${className}`}
      onCopy={block}
      onCut={block}
      onContextMenu={block}
      onDragStart={block}
    >
      {children}
    </div>
  );
};
