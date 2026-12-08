import { LoaderCircle } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
  fullScreen?: boolean;
}

export function LoadingState({ label = 'Memuat data…', fullScreen = false }: LoadingStateProps) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-2 py-10 text-sm text-text-muted ${fullScreen ? 'min-h-screen' : ''}`}
    >
      <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
      <span>{label}</span>
    </div>
  );
}
