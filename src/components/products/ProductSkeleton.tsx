export default function ProductSkeleton() {
  return (
    <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/80 overflow-hidden flex flex-col justify-between animate-pulse">
      <div className="aspect-square w-full bg-zinc-800/60" />

      <div className="p-5 space-y-4">
        <div className="space-y-2">
          <div className="h-3 w-16 bg-zinc-800 rounded-md" />
          <div className="h-5 w-3/4 bg-zinc-800 rounded-md" />
          <div className="h-3 w-full bg-zinc-800/70 rounded-md" />
          <div className="h-3 w-2/3 bg-zinc-800/70 rounded-md" />
        </div>

        <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
          <div className="h-6 w-20 bg-zinc-800 rounded-md" />
          <div className="h-9 w-20 bg-zinc-800 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}