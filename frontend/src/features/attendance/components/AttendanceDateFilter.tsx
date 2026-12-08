import { fieldBaseClass } from '@/components/ui/field-styles';
import { formatLongDate, jakartaToday, parseIsoDate, toIsoDate } from '@/lib/date';
import { CalendarDays, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DayPicker, type ClassNames } from 'react-day-picker';
import { id as idLocale } from 'react-day-picker/locale';

interface AttendanceDateFilterProps {
  value: string;
  onChange: (value: string) => void;
}

const calendarClassNames: Partial<ClassNames> = {
  root: 'text-sm text-text',
  months: 'relative',
  month: 'space-y-3',
  month_caption: 'flex h-9 items-center justify-center font-semibold text-text',
  nav: 'absolute inset-x-0 top-0 flex items-center justify-between',
  button_previous:
    'inline-flex h-9 w-9 items-center justify-center rounded-control text-accent transition hover:bg-accent-tint focus-visible:outline-2 focus-visible:outline-primary',
  button_next:
    'inline-flex h-9 w-9 items-center justify-center rounded-control text-accent transition hover:bg-accent-tint focus-visible:outline-2 focus-visible:outline-primary',
  month_grid: 'w-full border-collapse',
  weekday: 'w-10 pb-1 text-center text-xs font-bold uppercase tracking-wide text-text',
  day: 'p-0.5 text-center',
  day_button:
    'mx-auto flex h-9 w-9 items-center justify-center rounded-control text-sm text-text transition hover:bg-accent-tint focus-visible:outline-2 focus-visible:outline-primary',
  selected: '[&>button]:bg-primary [&>button]:font-semibold [&>button]:text-white [&>button:hover]:bg-primary-hover',
  today: '[&>button]:font-bold',
  outside: 'text-text-subtle',
  disabled: 'opacity-40 [&>button]:cursor-not-allowed',
};

export function AttendanceDateFilter({ value, onChange }: AttendanceDateFilterProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const selected = parseIsoDate(value);
  const today = jakartaToday();
  const label = selected ? formatLongDate(new Date(`${value}T00:00:00+07:00`)) : null;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="w-full space-y-2 sm:w-auto">
      <div className="flex flex-wrap items-center gap-3">
        <div ref={wrapperRef} className="relative w-full sm:w-72">
          <button
            type="button"
            aria-label="Tanggal presensi"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className={`relative flex items-center pl-10 pr-3 text-left ${fieldBaseClass} ${
              label ? 'text-text' : 'text-text-subtle'
            }`}
          >
            <CalendarDays
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-subtle"
            />
            {label ?? 'Pilih tanggal'}
          </button>

          {open && (
            <div
              role="dialog"
              aria-label="Pilih tanggal presensi"
              className="absolute left-0 top-full z-20 mt-2 rounded-card border border-accent/40 bg-surface p-3 shadow-card"
            >
              <DayPicker
                mode="single"
                locale={idLocale}
                weekStartsOn={1}
                showOutsideDays
                selected={selected}
                disabled={{ after: today }}
                endMonth={today}
                onSelect={(date) => {
                  if (!date) return;
                  onChange(toIsoDate(date));
                  setOpen(false);
                }}
                classNames={calendarClassNames}
              />
            </div>
          )}
        </div>

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex h-11 items-center gap-1.5 rounded-control px-3 text-sm font-medium text-text-muted transition hover:bg-surface-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X aria-hidden="true" className="h-4 w-4" />
            Hapus filter
          </button>
        )}
      </div>
    </div>
  );
}
