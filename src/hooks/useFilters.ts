"use client";

import { useCallback, useMemo, useState } from "react";

export type FilterState = Record<string, string>;

export interface UseFiltersResult {
  filters: FilterState;
  query: string;
  setQuery: (value: string) => void;
  setFilter: (key: string, value: string) => void;
  clear: () => void;
  activeCount: number;
}

const ALL = "all";

export function useFilters(initial: FilterState = {}): UseFiltersResult {
  const [filters, setFilters] = useState<FilterState>(initial);
  const [query, setQuery] = useState("");

  const setFilter = useCallback((key: string, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  }, []);

  const clear = useCallback(() => {
    setFilters(initial);
    setQuery("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCount = useMemo(
    () =>
      Object.values(filters).filter((value) => value && value !== ALL).length +
      (query.trim() ? 1 : 0),
    [filters, query],
  );

  return { filters, query, setQuery, setFilter, clear, activeCount };
}

export function matchesQuery(query: string, ...fields: (string | undefined | null)[]): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return fields.some((field) => (field ?? "").toLowerCase().includes(needle));
}
