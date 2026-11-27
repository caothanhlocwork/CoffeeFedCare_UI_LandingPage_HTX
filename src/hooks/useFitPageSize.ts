import { useEffect, useRef, useState } from 'react';

interface FitPageSizeOptions {
  /** Minimum rows per page even when the container is very short. */
  min?: number;
  /** Maximum rows per page even when the container is very tall. */
  max?: number;
  /** Pixels inside the measured container that are not rows (e.g. a sticky table header). */
  reserved?: number;
}

/**
 * Computes how many fixed-height rows fit inside a flex-sized container so a paginated list
 * fills the available viewport height without forcing the page to scroll.
 * Attach the returned ref to a container whose height does NOT depend on its rows
 * (use `flex-[1_1_0px]` + `min-h-*`).
 */
export function useFitPageSize(rowHeight: number, options: FitPageSizeOptions = {}) {
  const { min = 3, max = 12, reserved = 0 } = options;
  const ref = useRef<HTMLDivElement>(null);
  const [pageSize, setPageSize] = useState(min + 1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const usable = el.clientHeight - reserved;
      const fit = Math.floor(usable / rowHeight);
      const next = Math.max(min, Math.min(max, fit));
      setPageSize((prev) => (prev === next ? prev : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [rowHeight, min, max, reserved]);

  return [ref, pageSize] as const;
}
