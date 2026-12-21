"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/lib/utils/clipboard";
import { Button } from "./Button";

interface CopyButtonProps {
  value: string;
  label?: string;
  compact?: boolean;
}

export function CopyButton({ value, label = "Salin", compact = false }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);

  return (
    <Button
      type="button"
      variant="secondary"
      onClick={async () => {
        const ok = await copyText(value);
        setCopied(ok);
      }}
      className={compact ? "min-h-[38px] px-3 text-xs" : ""}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied ? "Tersalin" : label}
    </Button>
  );
}
