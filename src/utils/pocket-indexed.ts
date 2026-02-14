export interface PBData {
  id?: number;
  cellX: number;
  cellY: number;
  frame: string;
  photo: File | Blob | null;
  username: string;
  headIconUrl: string;
  created: string;
  updated: string;
}

export class PocketIndexed {
  private dbName = "LocalPocketBase";
  private storeName: string;
  private dbPromise: Promise<IDBDatabase>;

  constructor(storeName: string) {
    this.storeName = storeName;
    this.dbPromise = this.initDB();
  }

  private async initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: "id", autoIncrement: true });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  public async getFullList(): Promise<PBData[]> {
    const db = await this.dbPromise; // Wait for the promise to resolve
    return new Promise((resolve) => {
      const tx = db.transaction(this.storeName, "readonly");
      const store = tx.objectStore(this.storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
    });
  }

  public async create(data: Omit<PBData, "id" | "updated" | "created">): Promise<PBData> {
    const db = await this.dbPromise;
    const record: PBData = {
      ...data,
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, "readwrite");
      const store = tx.objectStore(this.storeName);
      const request = store.add(record);
      request.onsuccess = () => resolve({ ...record, id: request.result as number });
      request.onerror = () => reject(request.error);
    });
  }

  public async update(id: number, changes: Partial<PBData>): Promise<PBData> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, "readwrite");
      const store = tx.objectStore(this.storeName);
      const getReq = store.get(id);

      getReq.onsuccess = () => {
        if (!getReq.result) return reject("Record not found");
        const updated = { ...getReq.result, ...changes, updated: new Date().toISOString() };
        store.put(updated).onsuccess = () => resolve(updated);
      };
    });
  }

  public async delete(id: number): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve) => {
      const tx = db.transaction(this.storeName, "readwrite");
      tx.objectStore(this.storeName).delete(id).onsuccess = () => resolve();
    });
  }
}
