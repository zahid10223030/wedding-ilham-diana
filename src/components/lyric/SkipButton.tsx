"use client";

interface SkipButtonProps {
  onSkip: () => void;
}

export function SkipButton({ onSkip }: SkipButtonProps) {
  return (
    <button
      type="button"
      onClick={onSkip}
      className="pill-button fixed bottom-8 left-1/2 z-40 -translate-x-1/2"
      style={{ bottom: "calc(32px + env(safe-area-inset-bottom, 0px))" }}
    >
      Lewati
    </button>
  );
}
