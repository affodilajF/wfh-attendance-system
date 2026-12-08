import { Dialog } from '@/components/ui/dialog';
import { useState } from 'react';

interface AttendancePhotoProps {
  src: string;
  size?: 'sm' | 'lg';
}

export function AttendancePhoto({ src, size = 'sm' }: AttendancePhotoProps) {
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  if (failed) {
    return <span className="text-xs text-text-muted">Foto tidak tersedia</span>;
  }

  const imgClass =
    size === 'lg'
      ? 'aspect-square w-full max-w-xs rounded-card border border-border object-cover'
      : 'h-12 w-12 rounded-control border border-border object-cover';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Lihat foto bukti presensi"
        className="inline-block rounded-card transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <img src={src} alt="Foto Bukti Presensi" loading="lazy" onError={() => setFailed(true)} className={imgClass} />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Foto Bukti Presensi" size="xl">
        <img src={src} alt="Foto Bukti Presensi" className="max-h-[75vh] w-full rounded-control object-contain" />
      </Dialog>
    </>
  );
}
