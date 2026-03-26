/**
 * IndexedDB Wrapper Class - HSE Manager Pro
 * Quản lý lưu trữ dữ liệu với IndexedDB thay vì localStorage
 * Hỗ trợ: Incidents, Risks, Legal, Training, Documents, SOP, Budget, Inspections, Actions, Logs
 */

export interface DBConfig {
  name: string;
  version: number;
  stores: Record<string, string>; // storeName: keyPath
}

export class HSEDatabase {
  private db: IDBDatabase | null = null;
  private config: DBConfig;

  constructor(config: DBConfig) {
    this.config = config;
  }

  /**
   * Khởi tạo database
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.config.name, this.config.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Tạo các object stores
        Object.entries(this.config.stores).forEach(([storeName, keyPath]) => {
          if (!db.objectStoreNames.contains(storeName)) {
            const store = db.createObjectStore(storeName, { keyPath });
            // Tạo indexes cho các trường thường dùng
            if (storeName === 'legal') {
              store.createIndex('type', 'type', { unique: false });
              store.createIndex('field', 'field', { unique: false });
              store.createIndex('effectiveDate', 'effectiveDate', { unique: false });
            }
            if (storeName === 'incidents') {
              store.createIndex('status', 'status', { unique: false });
              store.createIndex('severity', 'severity', { unique: false });
              store.createIndex('date', 'date', { unique: false });
            }
            if (storeName === 'training') {
              store.createIndex('status', 'status', { unique: false });
              store.createIndex('expiryDate', 'expiryDate', { unique: false });
            }
            if (storeName === 'logs') {
              store.createIndex('timestamp', 'timestamp', { unique: false });
              store.createIndex('userId', 'userId', { unique: false });
              store.createIndex('action', 'action', { unique: false });
            }
          }
        });
      };
    });
  }

  /**
   * Thêm hoặc cập nhật một bản ghi
   */
  async put(storeName: string, data: any): Promise<IDBValidKey> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  /**
   * Lấy một bản ghi theo key
   */
  async get(storeName: string, key: IDBValidKey): Promise<any> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  /**
   * Lấy tất cả bản ghi từ một store
   */
  async getAll(storeName: string): Promise<any[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  /**
   * Tìm kiếm theo index
   */
  async query(storeName: string, indexName: string, value: any): Promise<any[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  /**
   * Xóa một bản ghi
   */
  async delete(storeName: string, key: IDBValidKey): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Xóa tất cả bản ghi trong một store
   */
  async clear(storeName: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Lấy số lượng bản ghi
   */
  async count(storeName: string): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.count();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  /**
   * Batch insert - Thêm nhiều bản ghi cùng lúc
   */
  async batchPut(storeName: string, dataArray: any[]): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);

      dataArray.forEach(data => {
        store.put(data);
      });

      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();
    });
  }

  /**
   * Export dữ liệu từ một store
   */
  async export(storeName: string): Promise<string> {
    const data = await this.getAll(storeName);
    return JSON.stringify(data, null, 2);
  }

  /**
   * Import dữ liệu vào một store
   */
  async import(storeName: string, jsonData: string): Promise<void> {
    const data = JSON.parse(jsonData);
    if (Array.isArray(data)) {
      await this.batchPut(storeName, data);
    } else {
      await this.put(storeName, data);
    }
  }

  /**
   * Đóng database
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

/**
 * Singleton instance của HSE Database
 */
let hseDB: HSEDatabase | null = null;

export async function initHSEDatabase(): Promise<HSEDatabase> {
  if (hseDB) return hseDB;

  const config: DBConfig = {
    name: 'HSEManagerPro',
    version: 1,
    stores: {
      incidents: 'id',
      risks: 'id',
      legal: 'id',
      training: 'id',
      documents: 'id',
      sops: 'id',
      budget: 'id',
      inspections: 'id',
      actions: 'id',
      logs: 'id',
      settings: 'key',
    },
  };

  hseDB = new HSEDatabase(config);
  await hseDB.init();
  return hseDB;
}

export function getHSEDatabase(): HSEDatabase {
  if (!hseDB) {
    throw new Error('Database not initialized. Call initHSEDatabase() first.');
  }
  return hseDB;
}
