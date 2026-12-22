export function SkeletonLoader() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="glass rounded-3xl p-6 space-y-4">
        <div className="h-14 w-40 rounded-xl bg-white/10" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-16 rounded-2xl bg-white/10" />)}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-3xl p-5 h-72 bg-white/5" />
        <div className="glass rounded-3xl p-5 h-72 bg-white/5" />
      </div>
    </div>
  );
}
