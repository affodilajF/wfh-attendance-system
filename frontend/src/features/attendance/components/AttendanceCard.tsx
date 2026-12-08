import { Card } from '@/components/ui/card';
import { useNow } from '@/hooks/useNow';
import { clockParts, formatLongDate, formatTime } from '@/lib/date';
import { CircleCheck, Clock, LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';

interface AttendanceCardProps {
  checkedInAt: string | null | undefined;
}

export function AttendanceCard({ checkedInAt }: AttendanceCardProps) {
  const now = useNow();
  const { time, zone } = clockParts(now);

  return (
    <Card className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-base font-medium text-text-muted">
          <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          {formatLongDate(now)}
        </p>
        <time dateTime={now.toISOString()} className="flex items-baseline gap-2 tabular-nums">
          <span className="text-5xl font-semibold tracking-tight text-text sm:text-6xl">{time}</span>
          <span className="text-lg font-medium text-text-muted">{zone}</span>
        </time>
      </div>

      <div className="w-full sm:w-72">
        {checkedInAt === undefined && (
          <StatusBanner
            tone="neutral"
            icon={<LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />}
            title="Memeriksa status"
          />
        )}
        {checkedInAt === null && (
          <StatusBanner
            tone="neutral"
            icon={<Clock aria-hidden="true" className="h-5 w-5" />}
            title="Belum presensi hari ini"
            detail=""
          />
        )}
        {checkedInAt && (
          <StatusBanner
            tone="success"
            icon={<CircleCheck aria-hidden="true" className="h-5 w-5" />}
            title="Sudah presensi hari ini"
            detail={`Tercatat pukul ${formatTime(checkedInAt)}`}
          />
        )}
      </div>
    </Card>
  );
}

interface StatusBannerProps {
  tone: 'neutral' | 'success';
  icon: ReactNode;
  title: string;
  detail?: string;
}

function StatusBanner({ tone, icon, title, detail }: StatusBannerProps) {
  const toneClass =
    tone === 'success' ? 'border-accent/40 bg-accent-tint text-accent' : 'border-border bg-surface-muted text-text';
  return (
    <div role="status" className={`flex items-start gap-3 rounded-card border px-4 py-4 ${toneClass}`}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="space-y-0.5">
        <p className="text-sm font-semibold">{title}</p>
        {detail && <p className="text-sm text-text-muted">{detail}</p>}
      </div>
    </div>
  );
}
