import { ErrorCode } from '@/lib/error-codes';
import { preparePhoto, type PhotoErrorCode } from '@/lib/image';
import { Camera, Image as ImageIcon, LoaderCircle, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CameraCapture } from './CameraCapture';

const PHOTO_ERROR_MESSAGES: Record<PhotoErrorCode, string> = {
  [ErrorCode.INVALID_IMAGE]: 'File bukan gambar yang valid',
  [ErrorCode.PHOTO_TOO_LARGE]: 'Ukuran foto maksimal 2 MB',
};

const buttonClass =
  'inline-flex h-10 cursor-pointer items-center rounded-control border border-accent/60 bg-surface px-4 text-sm font-medium text-text transition hover:bg-surface-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary';

const canUseWebcam = () => window.isSecureContext && !!navigator.mediaDevices?.getUserMedia;

interface PhotoPickerProps {
  onChange: (photo: Blob | null) => void;
  disabled?: boolean;
  serverError?: string | null;
}

export function PhotoPicker({ onChange, disabled = false, serverError }: PhotoPickerProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const latestRequest = useRef(0);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const ingest = async (source: Blob | undefined) => {
    if (!source) return;
    const requestId = ++latestRequest.current;
    setPreparing(true);
    setLocalError(null);
    onChange(null);

    let result: Awaited<ReturnType<typeof preparePhoto>>;
    try {
      result = await preparePhoto(source);
    } catch {
      result = { ok: false, code: ErrorCode.INVALID_IMAGE };
    }
    if (requestId !== latestRequest.current) return;

    setPreparing(false);
    if (!result.ok) {
      setPreview(null);
      setLocalError(PHOTO_ERROR_MESSAGES[result.code]);
      return;
    }
    setPreview(URL.createObjectURL(source));
    onChange(result.blob);
  };

  const removePhoto = () => {
    latestRequest.current++;
    setPreview(null);
    setLocalError(null);
    onChange(null);
  };

  const error = localError ?? serverError ?? null;
  const inputDisabled = disabled || preparing;
  const disabledClass = inputDisabled ? 'pointer-events-none opacity-50' : '';
  const webcam = canUseWebcam();

  return (
    <div className="space-y-3">
      {cameraOpen ? (
        <CameraCapture
          onCapture={(photo) => {
            setCameraOpen(false);
            ingest(photo);
          }}
          onClose={() => setCameraOpen(false)}
        />
      ) : !preview ? (
        <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-accent/60 bg-surface-muted px-4 py-8 text-center">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-text-muted shadow-card"
          >
            <Camera className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium text-text">Belum ada foto</p>
            <p className="text-xs text-text-muted">
              JPG atau PNG, maksimal 2 MB. Foto yang lebih besar dikecilkan otomatis.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {webcam ? (
              <button
                type="button"
                className={`${buttonClass} ${disabledClass}`}
                disabled={inputDisabled}
                onClick={() => setCameraOpen(true)}
              >
                <Camera className="mr-2 h-4 w-4" aria-hidden="true" />
                Buka kamera
              </button>
            ) : (
              <label className={`${buttonClass} ${disabledClass}`}>
                <Camera className="mr-2 h-4 w-4" aria-hidden="true" />
                Ambil foto
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  capture="environment"
                  className="sr-only"
                  disabled={inputDisabled}
                  onChange={(e) => ingest(e.target.files?.[0])}
                />
              </label>
            )}
            <label className={`${buttonClass} ${disabledClass}`}>
              <ImageIcon className="mr-2 h-4 w-4" aria-hidden="true" />
              Pilih dari galeri
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="sr-only"
                disabled={inputDisabled}
                onChange={(e) => ingest(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>
      ) : null}

      {preview && (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-card border border-border bg-surface-muted p-2">
            <img
              src={preview}
              alt="Pratinjau foto presensi"
              className="max-h-72 rounded-control object-contain"
            />
          </div>
          <button
            type="button"
            className={`${buttonClass} ${disabled ? 'pointer-events-none opacity-50' : ''}`}
            disabled={disabled}
            onClick={removePhoto}
          >
            <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
            Hapus foto
          </button>
        </div>
      )}

      {preparing && (
        <p role="status" className="flex items-center gap-2 text-sm text-text-muted">
          <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          Memproses foto…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
