import { Button } from '@/components/ui/button';
import { toApiError } from '@/lib/error';
import { ErrorCode } from '@/lib/error-codes';
import { useState } from 'react';
import { toast } from 'sonner';
import { createAttendance } from './attendance.api';
import { PhotoPicker } from './components/PhotoPicker';

const PHOTO_ERROR_CODES: readonly string[] = [
  ErrorCode.PHOTO_REQUIRED,
  ErrorCode.INVALID_IMAGE,
  ErrorCode.PHOTO_TOO_LARGE,
];

interface CheckInFormProps {
  onDone: () => void;
}

export function CheckInForm({ onDone }: CheckInFormProps) {
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!photo) return;
    setSubmitting(true);
    setPhotoError(null);
    setSubmitError(null);
    try {
      await createAttendance(photo);
      toast.success('Presensi berhasil dicatat');
      onDone();
    } catch (err) {
      const e = toApiError(err);
      if (e.code === ErrorCode.ALREADY_CHECKED_IN) {
        toast.info(e.message);
        onDone();
      } else if (PHOTO_ERROR_CODES.includes(e.code)) {
        setPhotoError(e.message);
      } else {
        setSubmitError(e.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <PhotoPicker onChange={setPhoto} disabled={submitting} serverError={photoError} />

      <div className="space-y-2">
        <Button className="w-full" disabled={!photo || submitting} loading={submitting} onClick={submit}>
          Kirim presensi
        </Button>
        {submitError && (
          <p role="alert" className="text-sm text-danger">
            {submitError}
          </p>
        )}
      </div>
    </div>
  );
}
