// * Drizzle has specific adapters for different database providers (like Postgres, MySQL, SQLite). Because you are using Cloudflare D1 (which is based on SQLite), you import the specialized d1 adapter.
import { drizzle } from 'drizzle-orm/d1';

// This imports all your table definitions (e.g., users table, products table) from your schema.ts file. Passing this to Drizzle allows it to provide autocomplete and type safety for your specific data structure.
import * as schema from './schema';

export type Env = {
    // This tells TypeScript that c.env.DB will be the actual connection object provided by Cloudflare to talk to your database.
    DB: D1Database;
    JWT_SECRET: string;
    PAYSTACK_SECRET_KEY: string;
};

// The Database Initialization Function
// It takes the raw D1Database binding (provided by Cloudflare).
export const createDb = (db: D1Database) => {
    return drizzle(db, { schema });
};
