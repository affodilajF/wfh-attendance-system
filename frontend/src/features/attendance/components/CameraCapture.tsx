import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';

function cameraErrorMessage(err: unknown): string {
  const name = err instanceof DOMException ? err.name : '';
  if (name === 'NotAllowedError') return 'Izin kamera ditolak. Pilih foto dari galeri.';
  if (name === 'NotFoundError') return 'Kamera tidak ditemukan. Pilih foto dari galeri.';
  return 'Kamera tidak bisa dibuka. Pilih foto dari galeri.';
}

interface CameraCaptureProps {
  onCapture: (photo: Blob) => void;
  onClose: () => void;
}

export function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setReady(true);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(cameraErrorMessage(err));
      });

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError('Foto tidak bisa diambil. Pilih foto dari galeri.');
      return;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    setCapturing(true);
    canvas.toBlob(
      (blob) => {
        setCapturing(false);
        if (blob) onCapture(blob);
      },
      'image/jpeg',
      0.92,
    );
  };

  if (error) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
        <Button variant="secondary" onClick={onClose}>
          Tutup kamera
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-label="Pratinjau kamera"
        className="w-full max-w-md rounded-control border border-border bg-text"
      />
      <div className="flex gap-2">
        <Button onClick={takePhoto} disabled={!ready || capturing} loading={capturing}>
          Ambil foto
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Tutup kamera
        </Button>
      </div>
    </div>
  );
}
