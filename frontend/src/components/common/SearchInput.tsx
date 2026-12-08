import { fieldBaseClass } from '@/components/ui/field-styles';
import { useDebounce } from '@/hooks/useDebounce';
import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface SearchInputProps {
  id: string;
  label: string;
  initialValue: string;
  onDebouncedChange: (value: string) => void;
  placeholder?: string;
}

export function SearchInput({ id, label, initialValue, onDebouncedChange, placeholder }: SearchInputProps) {
  const [text, setText] = useState(initialValue);
  const debounced = useDebounce(text, 300);
  const lastSent = useRef(initialValue);

  useEffect(() => {
    if (debounced === lastSent.current) return;
    lastSent.current = debounced;
    onDebouncedChange(debounced);
  }, [debounced, onDebouncedChange]);

  return (
    <div className="relative w-full max-w-md">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-subtle"
      />
      <input
        id={id}
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className={`block pl-10 pr-10 ${fieldBaseClass} [&::-webkit-search-cancel-button]:appearance-none`}
      />
      {text && (
        <button
          type="button"
          aria-label="Hapus pencarian"
          onClick={() => setText('')}
          className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-text-muted transition hover:bg-surface-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
