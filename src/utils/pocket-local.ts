// Note: LocalStorage has limited storage so we implemented the indexed data this file is completely safe to remove and if removed then update the src/hooks/index.ts file by removing the export * from "./pocket-local"
export interface PBLocalData {
  id: string;
  cellX: number;
  cellY: number;
  frame: string;
  photo: string;
  username: string;
  headIconUrl: string;
  created: string;
  updated: string;
}

export class PocketLocal {
  private storageKey: string;

  constructor(collectionName: string) {
    this.storageKey = `pb_${collectionName}`;
  }

  private getAll(): PBLocalData[] {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  public async create(data: Omit<PBLocalData, "id" | "created" | "updated">): Promise<PBLocalData> {
    const records = this.getAll();
    const newRecord: PBLocalData = {
      ...data,
      id: Math.random().toString(36).substring(2, 9),
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    };

    records.push(newRecord);
    localStorage.setItem(this.storageKey, JSON.stringify(records));
    return newRecord;
  }

  public getFullList(): PBLocalData[] {
    return this.getAll();
  }

  public update(
    id: string,
    changes: Omit<Partial<PBLocalData>, "id" | "updated" | "created">,
  ): PBLocalData | null {
    const records = this.getAll();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return null;
    records[index] = {
      ...records[index],
      ...changes,
      updated: new Date().toISOString(),
    };
    localStorage.setItem(this.storageKey, JSON.stringify(records));
    return records[index];
  }

  public delete(id: string) {
    const filtered = this.getAll().filter((r) => r.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(filtered));
  }

  static fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }
}
