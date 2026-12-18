import "@testing-library/jest-dom";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();

  return {
    get length(): number {
      return store.size;
    },
    clear(): void {
      store.clear();
    },
    getItem(key: string): string | null {
      return store.get(String(key)) ?? null;
    },
    key(index: number): string | null {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string): void {
      store.delete(String(key));
    },
    setItem(key: string, value: string): void {
      store.set(String(key), String(value));
    },
  };
}

function isStorage(value: unknown): value is Storage {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Partial<Storage>).getItem === "function" &&
    typeof (value as Partial<Storage>).setItem === "function" &&
    typeof (value as Partial<Storage>).removeItem === "function" &&
    typeof (value as Partial<Storage>).clear === "function"
  );
}

const existingWindowStorage =
  typeof window !== "undefined" ? window.localStorage : undefined;
const existingGlobalStorage = globalThis.localStorage;

const storage = isStorage(existingWindowStorage)
  ? existingWindowStorage
  : isStorage(existingGlobalStorage)
    ? existingGlobalStorage
    : createMemoryStorage();

if (!isStorage(existingGlobalStorage)) {
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    writable: true,
    configurable: true,
  });
}

if (typeof window !== "undefined" && !isStorage(existingWindowStorage)) {
  Object.defineProperty(window, "localStorage", {
    value: storage,
    writable: true,
    configurable: true,
  });
}
