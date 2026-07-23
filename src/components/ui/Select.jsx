import { useEffect, useRef, useState } from "react";

const accentBorderClasses = {
  amber: "focus:border-amber-300/70",
  emerald: "focus:border-emerald-300/70",
  fuchsia: "focus:border-fuchsia-300/70",
  sky: "focus:border-sky-300/70",
};

const accentActiveClasses = {
  amber: "bg-amber-400/15 text-amber-200",
  emerald: "bg-emerald-400/15 text-emerald-200",
  fuchsia: "bg-fuchsia-400/15 text-fuchsia-200",
  sky: "bg-sky-400/15 text-sky-200",
};

function normalizeOptions(options) {
  return options.map((option) =>
    typeof option === "string" ? { label: option, value: option } : option,
  );
}

function Select({
  accent = "emerald",
  className = "",
  name,
  onChange,
  options,
  placeholder = "Select...",
  value,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);

  const normalizedOptions = normalizeOptions(options);
  const selectedIndex = normalizedOptions.findIndex(
    (option) => option.value === value,
  );
  const selectedOption =
    selectedIndex >= 0 ? normalizedOptions[selectedIndex] : null;

  const borderClass = accentBorderClasses[accent] ?? accentBorderClasses.emerald;
  const activeClass = accentActiveClasses[accent] ?? accentActiveClasses.emerald;

  function openDropdown() {
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  }

  function toggleDropdown() {
    if (isOpen) {
      setIsOpen(false);
    } else {
      openDropdown();
    }
  }

  useEffect(() => {
    function handlePointerDown(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  function selectOption(option) {
    setIsOpen(false);
    if (option.value !== value) {
      onChange({ target: { name, value: option.value } });
    }
  }

  function handleKeyDown(event) {
    if (!isOpen) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openDropdown();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((current) =>
        Math.min(current + 1, normalizedOptions.length - 1),
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setHighlightedIndex(normalizedOptions.length - 1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const option = normalizedOptions[highlightedIndex];
      if (option) {
        selectOption(option);
      }
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`mt-2 flex w-full items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-left text-white outline-none transition ${borderClass} ${className}`}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        type="button"
      >
        <span className={selectedOption ? "text-white" : "text-slate-500"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          aria-hidden="true"
          className={`h-4 w-4 flex-shrink-0 text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M6 9l6 6 6-6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
        </svg>
      </button>

      {isOpen ? (
        <ul
          className="absolute z-20 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-white/10 bg-slate-900 p-1 shadow-xl shadow-black/40"
          role="listbox"
        >
          {normalizedOptions.map((option, index) => (
            <li
              aria-selected={option.value === value}
              className={`cursor-pointer rounded-xl px-3 py-2 text-sm transition ${
                option.value === value
                  ? activeClass
                  : index === highlightedIndex
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
              key={option.value}
              onClick={() => selectOption(option)}
              onMouseEnter={() => setHighlightedIndex(index)}
              role="option"
            >
              {option.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default Select;
