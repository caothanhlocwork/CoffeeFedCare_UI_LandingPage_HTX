import { useCallback, useMemo, useState } from 'react';

export interface PaginationResult<T> {
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  safePage: number;
  totalPages: number;
  startIndex: number;
  pagedItems: T[];
  resetPage: () => void;
}

/**
 * Reusable client-side pagination state & slicing helper with automatic bounds clamping.
 */
export function usePagination<T>(
  items: readonly T[],
  pageSize: number,
  initialPage = 1,
): PaginationResult<T> {
  const [page, setPage] = useState(initialPage);
  const effectiveSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / effectiveSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (safePage - 1) * effectiveSize;

  const pagedItems = useMemo(
    () => items.slice(startIndex, startIndex + effectiveSize),
    [items, startIndex, effectiveSize],
  );

  const resetPage = useCallback(() => setPage(1), []);

  return {
    page,
    setPage,
    safePage,
    totalPages,
    startIndex,
    pagedItems,
    resetPage,
  };
}
