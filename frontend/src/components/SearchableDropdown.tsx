import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

type DropdownOption = {
  value: string;
  label: string;
  hint?: string;
};

type Props = {
  value: string;
  options: DropdownOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  allowCustomValue?: boolean;
  customValueLabel?: string;
};

export const SearchableDropdown = ({
  value,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  onChange,
  disabled = false,
  allowCustomValue = false,
  customValueLabel = "Использовать"
}: Props) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedOption = useMemo(
    () => options.find((option) => option.value.toLowerCase() === value.trim().toLowerCase()),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return options;
    }

    return options.filter((option) => {
      const haystack = `${option.label} ${option.value} ${option.hint || ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [options, query]);

  const canUseCustomValue = useMemo(() => {
    if (!allowCustomValue) {
      return false;
    }

    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return false;
    }

    return !options.some(
      (option) =>
        option.value.toLowerCase() === trimmedQuery.toLowerCase() ||
        option.label.toLowerCase() === trimmedQuery.toLowerCase()
    );
  }, [allowCustomValue, options, query]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  const openDropdown = () => {
    if (disabled) {
      return;
    }

    setQuery(selectedOption?.label || value);
    setIsOpen(true);
  };

  const selectValue = (nextValue: string) => {
    onChange(nextValue);
    setQuery(nextValue);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
            return;
          }

          openDropdown();
        }}
        className={`input flex items-center justify-between gap-3 text-left disabled:opacity-60 ${
          isOpen
            ? "border-accent ring-4 ring-orange-100 dark:ring-orange-950"
            : ""
        }`}
      >
        <span className={selectedOption || value ? "text-ink dark:text-white" : "text-slate-400"}>
          {selectedOption?.label || value || placeholder}
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-slate-500 transition-transform dark:text-slate-400 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="panel absolute left-0 right-0 top-[calc(100%+0.75rem)] z-50 overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/95 shadow-[0_24px_70px_rgba(15,23,42,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/95 dark:shadow-[0_24px_70px_rgba(2,6,23,0.5)]">
          <div className="border-b border-pine/10 bg-gradient-to-b from-white/70 to-white/30 p-3 dark:border-white/10 dark:from-white/5 dark:to-transparent">
            <div className="flex items-center gap-2 rounded-2xl border border-pine/10 bg-white/90 px-3 py-2 shadow-sm dark:border-white/10 dark:bg-slate-950/80">
              <Search size={16} className="text-slate-400" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400 dark:text-white"
              />
            </div>
          </div>

          <div className="soft-scrollbar max-h-72 overflow-y-auto p-2">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected =
                  option.value.toLowerCase() === value.trim().toLowerCase();

                return (
                  <button
                    key={`${option.value}-${option.label}`}
                    type="button"
                    onClick={() => selectValue(option.value)}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm transition ${
                      isSelected
                        ? "bg-sand text-ink shadow-sm dark:bg-white/10 dark:text-white"
                        : "hover:bg-sand/80 dark:hover:bg-white/5"
                    }`}
                  >
                    <div>
                      <div className="font-medium text-ink dark:text-white">{option.label}</div>
                      {option.hint && (
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {option.hint}
                        </div>
                      )}
                    </div>
                    {isSelected && <Check size={16} className="mt-0.5 shrink-0 text-accent" />}
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-5 text-sm text-slate-500 dark:text-slate-400">
                {emptyText}
              </div>
            )}

            {canUseCustomValue && (
              <button
                type="button"
                onClick={() => selectValue(query.trim())}
                className="mt-1 flex w-full items-center justify-between rounded-2xl border border-dashed border-pine/15 bg-white/60 px-4 py-3 text-left text-sm transition hover:bg-sand dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
              >
                <span className="text-ink dark:text-white">
                  {customValueLabel}: {query.trim()}
                </span>
                <Check size={16} className="text-accent" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
