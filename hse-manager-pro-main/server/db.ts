import { eq } from "drizzle-orm";
import { drizzle as drizzleMySQL } from "drizzle-orm/mysql2";
import { drizzle as drizzelSQLite } from "drizzle-orm/better-sqlite3";
import { InsertUser, users, aiSettings, InsertAISettings, AISettings } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: any = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      // Auto-detect based on connection string
      if (process.env.DATABASE_URL.includes('sqlite')) {
        _db = drizzelSQLite(process.env.DATABASE_URL);
      } else {
        _db = drizzleMySQL(process.env.DATABASE_URL);
      }
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function saveAISettings(config: InsertAISettings): Promise<AISettings> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const existing = await db.select().from(aiSettings).limit(1);
    
    if (existing.length > 0) {
      await db.update(aiSettings).set(config).where(eq(aiSettings.id, existing[0].id));
      const updated = await db.select().from(aiSettings).where(eq(aiSettings.id, existing[0].id));
      return updated[0];
    } else {
      const result = await db.insert(aiSettings).values(config);
      const inserted = await db.select().from(aiSettings).limit(1);
      return inserted[0];
    }
  } catch (error) {
    console.error("[Database] Failed to save AI settings:", error);
    throw error;
  }
}

export async function getAISettings(): Promise<AISettings | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get AI settings: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(aiSettings).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get AI settings:", error);
    return undefined;
  }
}

// TODO: add feature queries here as your schema grows.
