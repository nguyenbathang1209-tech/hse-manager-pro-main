/**
 * Performance Optimization Utilities
 * Debounce, Throttle, Virtual Scrolling, Memoization
 */

/**
 * Debounce function - Delays execution until after wait ms of inactivity
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function - Executes at most once every wait ms
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  let previous = 0;

  return function executedFunction(...args: Parameters<T>) {
    const now = Date.now();
    const remaining = wait - (now - previous);

    if (remaining <= 0 || remaining > wait) {
      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
      previous = now;
      func(...args);
    } else if (!timeout) {
      timeout = setTimeout(() => {
        previous = Date.now();
        timeout = null;
        func(...args);
      }, remaining);
    }
  };
}

/**
 * Memoization - Cache function results
 */
export function memoize<T extends (...args: any[]) => any>(func: T): T {
  const cache = new Map();

  return ((...args: Parameters<T>) => {
    const key = JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = func(...args);
    cache.set(key, result);

    // Keep cache size reasonable
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }

    return result;
  }) as T;
}

/**
 * Virtual List Configuration
 */
export interface VirtualListConfig {
  itemHeight: number;
  containerHeight: number;
  bufferSize?: number;
}

/**
 * Virtual List - Only render visible items
 */
export class VirtualList<T> {
  private items: T[];
  private config: Required<VirtualListConfig>;
  private scrollTop = 0;

  constructor(items: T[], config: VirtualListConfig) {
    this.items = items;
    this.config = {
      ...config,
      bufferSize: config.bufferSize || 5,
    };
  }

  /**
   * Get visible items based on scroll position
   */
  getVisibleItems(scrollTop: number): { items: T[]; startIndex: number; endIndex: number } {
    this.scrollTop = scrollTop;

    const visibleCount = Math.ceil(this.config.containerHeight / this.config.itemHeight);
    const startIndex = Math.max(0, Math.floor(scrollTop / this.config.itemHeight) - this.config.bufferSize);
    const endIndex = Math.min(
      this.items.length,
      startIndex + visibleCount + this.config.bufferSize * 2
    );

    return {
      items: this.items.slice(startIndex, endIndex),
      startIndex,
      endIndex,
    };
  }

  /**
   * Get total height
   */
  getTotalHeight(): number {
    return this.items.length * this.config.itemHeight;
  }

  /**
   * Get offset for visible items
   */
  getOffset(startIndex: number): number {
    return startIndex * this.config.itemHeight;
  }

  /**
   * Update items
   */
  setItems(items: T[]) {
    this.items = items;
  }
}

/**
 * Request Animation Frame wrapper
 */
export function requestAnimFrame(callback: FrameRequestCallback): number {
  return (
    window.requestAnimationFrame ||
    (window as any).webkitRequestAnimationFrame ||
    (window as any).mozRequestAnimationFrame ||
    ((cb: FrameRequestCallback) => setTimeout(cb, 1000 / 60))
  )(callback);
}

/**
 * Cancel Animation Frame wrapper
 */
export function cancelAnimFrame(id: number): void {
  (
    window.cancelAnimationFrame ||
    (window as any).webkitCancelAnimationFrame ||
    (window as any).mozCancelAnimationFrame ||
    clearTimeout
  )(id);
}

/**
 * Intersection Observer wrapper - Lazy loading
 */
export class LazyLoader {
  private observer: IntersectionObserver | null = null;
  private callbacks: Map<Element, () => void> = new Map();

  constructor(options?: IntersectionObserverInit) {
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const callback = this.callbacks.get(entry.target);
          if (callback) {
            callback();
            this.observer?.unobserve(entry.target);
            this.callbacks.delete(entry.target);
          }
        }
      });
    }, options);
  }

  /**
   * Observe element
   */
  observe(element: Element, callback: () => void) {
    this.callbacks.set(element, callback);
    this.observer?.observe(element);
  }

  /**
   * Unobserve element
   */
  unobserve(element: Element) {
    this.observer?.unobserve(element);
    this.callbacks.delete(element);
  }

  /**
   * Disconnect observer
   */
  disconnect() {
    this.observer?.disconnect();
    this.callbacks.clear();
  }
}

/**
 * Batch updates - Group multiple updates
 */
export class BatchUpdater<T> {
  private queue: T[] = [];
  private timeout: NodeJS.Timeout | null = null;
  private callback: (items: T[]) => void;
  private batchSize: number;
  private batchDelay: number;

  constructor(
    callback: (items: T[]) => void,
    batchSize: number = 10,
    batchDelay: number = 100
  ) {
    this.callback = callback;
    this.batchSize = batchSize;
    this.batchDelay = batchDelay;
  }

  /**
   * Add item to queue
   */
  add(item: T) {
    this.queue.push(item);

    if (this.queue.length >= this.batchSize) {
      this.flush();
    } else if (!this.timeout) {
      this.timeout = setTimeout(() => this.flush(), this.batchDelay);
    }
  }

  /**
   * Flush queue
   */
  flush() {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }

    if (this.queue.length > 0) {
      const items = this.queue.splice(0);
      this.callback(items);
    }
  }

  /**
   * Clear queue
   */
  clear() {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
    this.queue = [];
  }
}

/**
 * Performance Monitor
 */
export class PerformanceMonitor {
  private marks: Map<string, number> = new Map();
  private metrics: Map<string, number[]> = new Map();

  /**
   * Start measuring
   */
  start(label: string) {
    this.marks.set(label, performance.now());
  }

  /**
   * End measuring
   */
  end(label: string): number {
    const startTime = this.marks.get(label);
    if (!startTime) {
      console.warn(`No start mark for ${label}`);
      return 0;
    }

    const duration = performance.now() - startTime;
    this.marks.delete(label);

    // Store metric
    if (!this.metrics.has(label)) {
      this.metrics.set(label, []);
    }
    this.metrics.get(label)!.push(duration);

    return duration;
  }

  /**
   * Get average time for label
   */
  getAverage(label: string): number {
    const times = this.metrics.get(label) || [];
    if (times.length === 0) return 0;
    return times.reduce((a, b) => a + b, 0) / times.length;
  }

  /**
   * Get all metrics
   */
  getMetrics() {
    const result: Record<string, { count: number; average: number; min: number; max: number }> = {};

    this.metrics.forEach((times: number[], label: string) => {
      result[label] = {
        count: times.length,
        average: times.reduce((a: number, b: number) => a + b, 0) / times.length,
        min: Math.min(...times),
        max: Math.max(...times),
      };
    });

    return result;
  }

  /**
   * Clear metrics
   */
  clear() {
    this.marks.clear();
    this.metrics.clear();
  }

  /**
   * Log metrics
   */
  log() {
    console.table(this.getMetrics());
  }
}

/**
 * Singleton instance
 */
let performanceMonitor: PerformanceMonitor | null = null;

export function getPerformanceMonitor(): PerformanceMonitor {
  if (!performanceMonitor) {
    performanceMonitor = new PerformanceMonitor();
  }
  return performanceMonitor;
}
