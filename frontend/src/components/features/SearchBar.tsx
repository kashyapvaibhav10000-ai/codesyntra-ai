'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import { searchApi } from '@/lib/api/search';

interface SearchBarProps {
  defaultValue?: string;
  onSearch?: (q: string) => void;
  autoFocus?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'text-sm py-2 px-3',
  md: 'text-base py-2.5 px-4',
  lg: 'text-lg py-3 px-5',
};

export function SearchBar({
  defaultValue = '',
  onSearch,
  autoFocus = false,
  size = 'md',
}: SearchBarProps): React.ReactElement {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) { setSuggestions([]); return; }
    try {
      const results = await searchApi.autocomplete(q);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    } catch {
      setSuggestions([]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const val = e.target.value;
    setQuery(val);
    setSelectedIdx(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => void fetchSuggestions(val), 300);
  };

  const handleSubmit = (q: string): void => {
    setShowSuggestions(false);
    if (onSearch) {
      onSearch(q);
    } else {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(selectedIdx >= 0 ? (suggestions[selectedIdx] ?? query) : query);
    } else if (e.key === 'ArrowDown') {
      setSelectedIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      setSelectedIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          placeholder="Search repositories, frameworks, architectures..."
          className={clsx(
            'w-full pl-10 pr-4 border border-border rounded-btn bg-background text-primary',
            'placeholder:text-muted focus:outline-none focus:border-primary transition-colors',
            sizeClasses[size]
          )}
          aria-label="Search"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
        />
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute top-full mt-1 left-0 right-0 bg-background border border-border rounded-card shadow-lg z-20 overflow-hidden">
          {suggestions.map((s, i) => (
            <li key={s}>
              <button
                className={clsx(
                  'w-full text-left px-4 py-2 text-sm transition-colors',
                  i === selectedIdx ? 'bg-surface text-primary' : 'text-muted hover:bg-surface hover:text-primary'
                )}
                onMouseDown={() => { setQuery(s); handleSubmit(s); }}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
