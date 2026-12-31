export default function AppLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="border-b border-border-muted bg-panel px-6 py-14 md:py-20">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-3 w-28 bg-border-muted" />
          <div className="h-9 w-64 bg-border-muted" />
          <div className="h-4 w-full max-w-lg bg-border-muted/70" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-6">
        <div className="h-12 w-full border border-border-muted bg-panel" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 border border-border-muted bg-panel p-5 space-y-4"
            >
              <div className="h-28 w-full bg-bg-muted" />
              <div className="h-4 w-3/4 bg-border-muted" />
              <div className="h-3 w-full bg-border-muted/70" />
              <div className="h-3 w-2/3 bg-border-muted/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
