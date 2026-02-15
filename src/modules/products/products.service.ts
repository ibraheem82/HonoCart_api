import { eq, sql } from 'drizzle-orm';
import { createDb, Env } from '../../db';
import { products } from '../../db/schema';
import { nanoid } from 'nanoid';

export class ProductService {
    private db;

    constructor(env: Env) {
        this.db = createDb(env.DB);
    }

    async findAll(limit = 20, offset = 0) {
        // In a real app, we'd add caching (KV) here as per PRD
        const data = await this.db.select().from(products).limit(limit).offset(offset).all();
        const countResult = await this.db.select({ count: sql<number>`count(*)` }).from(products).get();
        const total = countResult?.count || 0;

        return {
            data,
            meta: {
                total,
                page: Math.floor(offset / limit) + 1,
                limit
            }
        };
    }

    async findById(id: string) {
        return this.db.select().from(products).where(eq(products.id, id)).get();
    }

    async create(data: { name: string; slug: string; price_cents: number; inventory_count: number; images?: string[] }) {
        const id = nanoid();
        const newProduct = {
            id,
            ...data,
        };
        await this.db.insert(products).values(newProduct);
        return newProduct;
    }
}
