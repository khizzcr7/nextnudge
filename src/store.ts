import type { Application } from "./types";

/**
 * Data layer. Today it persists to localStorage so the app runs anywhere
 * with zero setup. The interface is deliberately shaped like the Amplify
 * Data API (list/create/update/remove) so swapping in the Amplify backend
 * (managed Postgres + row-level security) is a one-file change.
 */
export interface AppStore {
  list(): Promise<Application[]>;
  create(app: Application): Promise<Application>;
  update(app: Application): Promise<Application>;
  remove(id: string): Promise<void>;
  replaceAll(apps: Application[]): Promise<void>;
}

const KEY = "nextnudge.applications.v1";

function read(): Application[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Application[]) : [];
  } catch {
    return [];
  }
}

function write(apps: Application[]): void {
  localStorage.setItem(KEY, JSON.stringify(apps));
}

export const localStore: AppStore = {
  async list() {
    return read();
  },
  async create(app) {
    const apps = read();
    apps.unshift(app);
    write(apps);
    return app;
  },
  async update(app) {
    write(read().map((a) => (a.id === app.id ? app : a)));
    return app;
  },
  async remove(id) {
    write(read().filter((a) => a.id !== id));
  },
  async replaceAll(apps) {
    write(apps);
  },
};

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function todayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}
