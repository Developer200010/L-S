const Bar = ({ className }: { className: string }) => <div className={`rounded bg-line ${className}`} />;

/** Gray rows in the shape of a table, with a light that sweeps across them while its data loads. */
export function TableSkeleton() {
  return (
    <div role="status" className="table-wrap shine">
      <span className="sr-only">Loading...</span>
      <div className="h-12 bg-sand" />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="grid grid-cols-3 gap-6 border-t border-line px-4 py-5 sm:grid-cols-5">
          <Bar className="h-4" />
          <Bar className="h-4" />
          <Bar className="h-4" />
          <Bar className="h-4 max-sm:hidden" />
          <Bar className="h-4 max-sm:hidden" />
        </div>
      ))}
    </div>
  );
}

/** A heading and a table, for any dashboard page that is still loading. */
export function PageSkeleton() {
  return (
    <>
      <div className="shine mb-6 flex w-fit items-center gap-3">
        <div className="size-11 rounded-full bg-sand" />
        <Bar className="h-8 w-48" />
      </div>
      <TableSkeleton />
    </>
  );
}
