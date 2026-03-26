/**
 * Mobile Responsiveness Utilities
 * Breakpoints, Media queries, Responsive helpers
 */

export const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/**
 * Get current breakpoint
 */
export function getCurrentBreakpoint(): Breakpoint {
  const width = window.innerWidth;

  if (width >= BREAKPOINTS['2xl']) return '2xl';
  if (width >= BREAKPOINTS.xl) return 'xl';
  if (width >= BREAKPOINTS.lg) return 'lg';
  if (width >= BREAKPOINTS.md) return 'md';
  if (width >= BREAKPOINTS.sm) return 'sm';
  return 'xs';
}

/**
 * Check if screen is mobile
 */
export function isMobile(): boolean {
  return window.innerWidth < BREAKPOINTS.md;
}

/**
 * Check if screen is tablet
 */
export function isTablet(): boolean {
  const width = window.innerWidth;
  return width >= BREAKPOINTS.md && width < BREAKPOINTS.lg;
}

/**
 * Check if screen is desktop
 */
export function isDesktop(): boolean {
  return window.innerWidth >= BREAKPOINTS.lg;
}

/**
 * Media query listener
 */
export class MediaQueryListener {
  private listeners: Map<string, MediaQueryList> = new Map();
  private callbacks: Map<string, Set<(matches: boolean) => void>> = new Map();

  /**
   * Listen to media query
   */
  listen(query: string, callback: (matches: boolean) => void) {
    if (!this.listeners.has(query)) {
      const mql = window.matchMedia(query);
      this.listeners.set(query, mql);
      this.callbacks.set(query, new Set());

      mql.addEventListener('change', (e) => {
        const cbs = this.callbacks.get(query);
        if (cbs) {
          cbs.forEach(cb => cb(e.matches));
        }
      });
    }

    const cbs = this.callbacks.get(query)!;
    cbs.add(callback);

    // Call immediately with current state
    callback(this.listeners.get(query)!.matches);

    // Return unsubscribe function
    return () => {
      cbs.delete(callback);
    };
  }

  /**
   * Listen to breakpoint
   */
  listenToBreakpoint(breakpoint: Breakpoint, callback: (matches: boolean) => void) {
    const query = `(min-width: ${BREAKPOINTS[breakpoint]}px)`;
    return this.listen(query, callback);
  }

  /**
   * Get current matches
   */
  getMatches(query: string): boolean {
    return this.listeners.get(query)?.matches ?? window.matchMedia(query).matches;
  }

  /**
   * Cleanup
   */
  cleanup() {
    this.listeners.forEach(mql => {
      mql.removeEventListener('change', () => {});
    });
    this.listeners.clear();
    this.callbacks.clear();
  }
}

/**
 * Singleton instance
 */
let mediaQueryListener: MediaQueryListener | null = null;

export function getMediaQueryListener(): MediaQueryListener {
  if (!mediaQueryListener) {
    mediaQueryListener = new MediaQueryListener();
  }
  return mediaQueryListener;
}

/**
 * Responsive grid configuration
 */
export const RESPONSIVE_GRID = {
  xs: 1,
  sm: 1,
  md: 2,
  lg: 3,
  xl: 4,
  '2xl': 4,
} as const;

/**
 * Get grid columns for current breakpoint
 */
export function getGridColumns(): number {
  const breakpoint = getCurrentBreakpoint();
  return RESPONSIVE_GRID[breakpoint];
}

/**
 * Responsive table configuration
 */
export const RESPONSIVE_TABLE = {
  xs: { fontSize: 'text-xs', padding: 'px-2 py-1' },
  sm: { fontSize: 'text-xs', padding: 'px-2 py-1' },
  md: { fontSize: 'text-sm', padding: 'px-3 py-2' },
  lg: { fontSize: 'text-sm', padding: 'px-4 py-3' },
  xl: { fontSize: 'text-base', padding: 'px-4 py-3' },
  '2xl': { fontSize: 'text-base', padding: 'px-6 py-4' },
} as const;

/**
 * Get table styles for current breakpoint
 */
export function getTableStyles() {
  const breakpoint = getCurrentBreakpoint();
  return RESPONSIVE_TABLE[breakpoint];
}

/**
 * Touch detection
 */
export function isTouchDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    (('ontouchstart' in window) ||
      (navigator.maxTouchPoints > 0) ||
      ((navigator as any).msMaxTouchPoints > 0))
  );
}

/**
 * Orientation detection
 */
export function getOrientation(): 'portrait' | 'landscape' {
  if (typeof window === 'undefined') return 'portrait';
  return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
}

/**
 * Safe area insets (for notch devices)
 */
export function getSafeAreaInsets() {
  const style = getComputedStyle(document.documentElement);
  return {
    top: style.getPropertyValue('--safe-area-inset-top') || '0',
    right: style.getPropertyValue('--safe-area-inset-right') || '0',
    bottom: style.getPropertyValue('--safe-area-inset-bottom') || '0',
    left: style.getPropertyValue('--safe-area-inset-left') || '0',
  };
}

/**
 * Viewport dimensions
 */
export function getViewportDimensions() {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: window.devicePixelRatio,
  };
}
