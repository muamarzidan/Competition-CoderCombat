import { useEffect, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';


interface CopyButtonProps {
  value: string;
  label: string;
  className?: string;
};

export default function CopyButton({ value, label, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
    };
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} - tersalin` : label}
      title={copied ? 'Tersalin!' : label}
      className={`inline-flex shrink-0 items-center justify-center rounded-md border border-border p-2 text-text-muted transition-colors hover:border-primary hover:text-primary ${className}`}
    >
      {copied ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
    </button>
  );
};
