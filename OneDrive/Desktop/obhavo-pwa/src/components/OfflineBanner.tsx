import { RotateCw, WifiOff } from 'lucide-react';

interface Props {
  title: string;
  message: string;
  onRetry: () => void;
}

export function OfflineBanner({ title, message, onRetry }: Props) {
  return (
    <div className="glass rounded-2xl p-4 border border-amber-400/35 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5">
        <WifiOff className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-200">{title}</p>
          <p className="text-xs text-slate-300 mt-0.5">{message}</p>
        </div>
      </div>
      <button onClick={onRetry} className="px-3.5 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/30 text-amber-100 text-xs font-semibold flex items-center gap-1.5 shrink-0">
        <RotateCw className="w-3.5 h-3.5" /> Qayta urinish
      </button>
    </div>
  );
}
