import React, { useState, useEffect, useMemo, useRef } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "../../lib/utils";

interface TimezoneOption {
  id: string;
  label: string;
  searchTerms: string[];
  tzName: string;
  offsetString: string;
  tz: string;
}

export function TimezoneSelect({
  value,
  onChange,
  className
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const timezones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone").map(tz => {
        const formatter = new Intl.DateTimeFormat("en", { timeZone: tz, timeZoneName: "long" });
        const parts = formatter.formatToParts(new Date());
        const tzName = parts.find(p => p.type === "timeZoneName")?.value || tz;

        const shortFormatter = new Intl.DateTimeFormat("en", { timeZone: tz, timeZoneName: "short" });
        const shortParts = shortFormatter.formatToParts(new Date());
        const shortTzName = shortParts.find(p => p.type === "timeZoneName")?.value || "";

        const date = new Date();
        const utcDate = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
        const tzDate = new Date(date.toLocaleString("en-US", { timeZone: tz }));
        const offset = (tzDate.getTime() - utcDate.getTime()) / 60000;
        const sign = offset >= 0 ? "+" : "-";
        const hours = Math.floor(Math.abs(offset) / 60).toString().padStart(2, "0");
        const minutes = (Math.abs(offset) % 60).toString().padStart(2, "0");
        const offsetString = `UTC ${sign}${hours}:${minutes}`;

        let displayTzName = tzName;
        if (shortTzName && shortTzName !== tzName && !shortTzName.startsWith("GMT")) {
          displayTzName = `${tzName} (${shortTzName})`;
        }

        return {
          id: tz,
          tzName: displayTzName,
          tz,
          offsetString,
          label: `${displayTzName} • ${tz} • ${offsetString}`,
          searchTerms: [tz.toLowerCase(), displayTzName.toLowerCase(), shortTzName.toLowerCase(), tz.split("/").join(" ").toLowerCase()]
        };
      });
    } catch (e) {
      return [];
    }
  }, []);

  const filteredTimezones = useMemo(() => {
    if (!search) return timezones;
    const lowerSearch = search.toLowerCase();
    return timezones.filter(tz => tz.searchTerms.some(term => term.includes(lowerSearch)));
  }, [timezones, search]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = timezones.find(tz => tz.id === value);

  return (
    <div className={cn("relative w-full", className)} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 hover:bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
      >
        <span className="truncate pr-4 text-left">
          {selectedOption ? selectedOption.label : "Select timezone..."}
        </span>
        <ChevronsUpDown className="h-4 w-4 text-gray-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden">
          <div className="flex items-center px-3 py-2 border-b border-gray-100 bg-gray-50 dark:bg-gray-800/50">
            <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
            <input
              autoFocus
              className="w-full bg-transparent border-none focus:outline-none text-sm"
              placeholder="Search timezones (e.g., India, Dubai, London)..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-60 overflow-auto py-1 custom-scrollbar">
            {filteredTimezones.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500 text-center">No timezones found.</div>
            ) : (
              filteredTimezones.map(tz => (
                <button
                  key={tz.id}
                  type="button"
                  className={cn(
                    "w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:bg-gray-800 flex items-center justify-between transition-colors",
                    value === tz.id ? "bg-primary-50 text-primary-900" : "text-gray-700 dark:text-gray-300"
                  )}
                  onClick={() => {
                    onChange(tz.id);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <div className="flex flex-col truncate pr-4">
                    <span className="font-medium truncate">{tz.tzName}</span>
                    <span className="text-xs text-gray-500 truncate">{tz.tz} • {tz.offsetString}</span>
                  </div>
                  {value === tz.id && <Check className="h-4 w-4 text-primary-600 shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
