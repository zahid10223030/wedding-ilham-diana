export function OrnamentDivider() {
  return (
    <div className="mx-auto mt-4 flex w-40 items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-amber/50" />
      <span className="h-2 w-2 rotate-45 border border-amber/80" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-amber/50" />
    </div>
  );
}
