import { openDB, type IDBPDatabase } from "idb";
import type { LocationsMeta, PendingOfflinePlan, Product, SHG } from "./types";

const DB_NAME = "sanghaflow-offline-db";
const DB_VERSION = 1;
const STORE_PENDING_PLANS = "pending_plans";
const STORE_CATALOG_CACHE = "catalog_cache";

async function getDb(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_PENDING_PLANS)) {
        db.createObjectStore(STORE_PENDING_PLANS, { keyPath: "client_sync_id" });
      }
      if (!db.objectStoreNames.contains(STORE_CATALOG_CACHE)) {
        db.createObjectStore(STORE_CATALOG_CACHE, { keyPath: "key" });
      }
    },
  });
}

export async function enqueueOfflinePlan(
  plan: PendingOfflinePlan,
  userScopeId = "guest"
): Promise<void> {
  const db = await getDb();
  await db.put(STORE_PENDING_PLANS, { ...plan, user_scope: userScopeId });
}

export async function getPendingOfflinePlans(
  userScopeId = "guest"
): Promise<PendingOfflinePlan[]> {
  const db = await getDb();
  const items = (await db.getAll(STORE_PENDING_PLANS)) as PendingOfflinePlan[];
  return items
    .filter((item) => (item.user_scope ?? "judge_demo") === userScopeId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function removePendingOfflinePlans(
  clientSyncIds: string[]
): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(STORE_PENDING_PLANS, "readwrite");
  for (const id of clientSyncIds) {
    await tx.store.delete(id);
  }
  await tx.done;
}

export async function cacheCatalog(data: {
  shgs?: SHG[];
  products?: Product[];
  locations?: LocationsMeta;
}): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(STORE_CATALOG_CACHE, "readwrite");
  if (data.shgs) await tx.store.put({ key: "shgs", value: data.shgs });
  if (data.products) await tx.store.put({ key: "products", value: data.products });
  if (data.locations)
    await tx.store.put({ key: "locations", value: data.locations });
  await tx.done;
}

export async function readCachedCatalog(): Promise<{
  shgs: SHG[] | null;
  products: Product[] | null;
  locations: LocationsMeta | null;
}> {
  const db = await getDb();
  const shgsEntry = await db.get(STORE_CATALOG_CACHE, "shgs");
  const productsEntry = await db.get(STORE_CATALOG_CACHE, "products");
  const locationsEntry = await db.get(STORE_CATALOG_CACHE, "locations");
  return {
    shgs: (shgsEntry?.value as SHG[]) ?? null,
    products: (productsEntry?.value as Product[]) ?? null,
    locations: (locationsEntry?.value as LocationsMeta) ?? null,
  };
}
