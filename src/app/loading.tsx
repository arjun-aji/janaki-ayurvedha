export default function Loading() {
  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-10 space-y-6 animate-pulse">
      <div className="h-9 w-64 rounded-xl bg-sage/70" />
      <div className="h-4 w-96 max-w-full rounded-lg bg-sage/50" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-64 rounded-2xl bg-sage/50 border border-ink/5" />
        ))}
      </div>
    </div>
  );
}
