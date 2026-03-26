/**
 * Advanced Search & Filter Service
 * Cung cấp tìm kiếm nâng cao, lọc phức tạp, và lưu tìm kiếm
 */

export interface SearchCriteria {
  query?: string;
  filters?: Record<string, any>;
  dateRange?: {
    start: Date;
    end: Date;
  };
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SavedSearch {
  id: string;
  name: string;
  module: string;
  criteria: SearchCriteria;
  createdAt: string;
}

/**
 * Advanced Search Service
 */
export class AdvancedSearchService {
  private savedSearches: SavedSearch[] = [];

  constructor() {
    this.loadSavedSearches();
  }

  /**
   * Search in array of objects
   */
  search<T extends Record<string, any>>(
    data: T[],
    criteria: SearchCriteria
  ): T[] {
    let results = [...data];

    // Text search
    if (criteria.query) {
      const query = criteria.query.toLowerCase();
      results = results.filter(item =>
        Object.values(item).some(
          value =>
            value &&
            String(value).toLowerCase().includes(query)
        )
      );
    }

    // Filter by criteria
    if (criteria.filters) {
      Object.entries(criteria.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            // Multi-select filter
            results = results.filter(item =>
              value.includes(item[key])
            );
          } else if (typeof value === 'object') {
            // Range filter
            results = results.filter(item => {
              if (value.min !== undefined && item[key] < value.min) return false;
              if (value.max !== undefined && item[key] > value.max) return false;
              return true;
            });
          } else {
            // Exact match filter
            results = results.filter(item => item[key] === value);
          }
        }
      });
    }

    // Date range filter
    if (criteria.dateRange) {
      results = results.filter(item => {
        const itemDate = new Date(item.date || item.createdAt);
        return (
          itemDate >= criteria.dateRange!.start &&
          itemDate <= criteria.dateRange!.end
        );
      });
    }

    // Sorting
    if (criteria.sortBy) {
      results.sort((a, b) => {
        const aVal = a[criteria.sortBy!];
        const bVal = b[criteria.sortBy!];

        if (aVal < bVal) return criteria.sortOrder === 'desc' ? 1 : -1;
        if (aVal > bVal) return criteria.sortOrder === 'desc' ? -1 : 1;
        return 0;
      });
    }

    return results;
  }

  /**
   * Search with debounce (for real-time search)
   */
  debounceSearch<T extends Record<string, any>>(
    data: T[],
    criteria: SearchCriteria,
    delay: number = 300
  ): Promise<T[]> {
    return new Promise(resolve => {
      const timeout = setTimeout(() => {
        resolve(this.search(data, criteria));
      }, delay);

      return () => clearTimeout(timeout);
    });
  }

  /**
   * Fuzzy search (approximate matching)
   */
  fuzzySearch<T extends Record<string, any>>(
    data: T[],
    query: string,
    searchFields: string[]
  ): T[] {
    const queryLower = query.toLowerCase();

    return data.filter(item => {
      return searchFields.some(field => {
        const value = String(item[field] || '').toLowerCase();
        return this.calculateSimilarity(queryLower, value) > 0.6;
      });
    });
  }

  /**
   * Calculate string similarity (0-1)
   */
  private calculateSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.getEditDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Levenshtein distance
   */
  private getEditDistance(s1: string, s2: string): number {
    const costs: number[] = [];

    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) {
          costs[j] = j;
        } else if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[s2.length] = lastValue;
    }

    return costs[s2.length];
  }

  /**
   * Save search
   */
  saveSearch(name: string, module: string, criteria: SearchCriteria) {
    const search: SavedSearch = {
      id: 'SEARCH' + Date.now(),
      name,
      module,
      criteria,
      createdAt: new Date().toISOString(),
    };

    this.savedSearches.push(search);
    this.persistSavedSearches();
    return search;
  }

  /**
   * Get saved searches
   */
  getSavedSearches(module?: string): SavedSearch[] {
    if (module) {
      return this.savedSearches.filter(s => s.module === module);
    }
    return this.savedSearches;
  }

  /**
   * Delete saved search
   */
  deleteSavedSearch(id: string) {
    this.savedSearches = this.savedSearches.filter(s => s.id !== id);
    this.persistSavedSearches();
  }

  /**
   * Persist saved searches to localStorage
   */
  private persistSavedSearches() {
    try {
      localStorage.setItem(
        'hse_saved_searches',
        JSON.stringify(this.savedSearches)
      );
    } catch (error) {
      console.error('Error saving searches:', error);
    }
  }

  /**
   * Load saved searches from localStorage
   */
  private loadSavedSearches() {
    try {
      const saved = localStorage.getItem('hse_saved_searches');
      if (saved) {
        this.savedSearches = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading searches:', error);
    }
  }

  /**
   * Export search results
   */
  exportResults<T extends Record<string, any>>(
    results: T[],
    format: 'csv' | 'json' = 'csv'
  ): string {
    if (format === 'json') {
      return JSON.stringify(results, null, 2);
    }

    // CSV export
    if (results.length === 0) return '';

    const headers = Object.keys(results[0]);
    const rows = results.map(item =>
      headers.map(header => {
        const value = item[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    );

    return [headers.join(','), ...rows].join('\n');
  }

  /**
   * Get search statistics
   */
  getSearchStats() {
    return {
      totalSavedSearches: this.savedSearches.length,
      searchesByModule: this.savedSearches.reduce((acc, s) => {
        acc[s.module] = (acc[s.module] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };
  }
}

/**
 * Singleton instance
 */
let searchService: AdvancedSearchService | null = null;

export function getAdvancedSearchService(): AdvancedSearchService {
  if (!searchService) {
    searchService = new AdvancedSearchService();
  }
  return searchService;
}
