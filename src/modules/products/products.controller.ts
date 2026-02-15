import { Context } from 'hono';
import { ProductService } from './products.service';
import { Env } from '../../db/index';

export class ProductController {

    static async list(c: Context<{ Bindings: Env }>) {
        const limit = parseInt(c.req.query('limit') || '20');
        const offset = parseInt(c.req.query('offset') || '0');

        const service = new ProductService(c.env);
        const result = await service.findAll(limit, offset);

        return c.json(result);
    }

    static async get(c: Context<{ Bindings: Env }>) {
        const id = c.req.param('id');
        const service = new ProductService(c.env);
        const product = await service.findById(id);

        if (!product) {
            return c.json({ error: 'Product not found' }, 404);
        }

        return c.json(product);
    }

    // Admin only
    static async create(c: Context<{ Bindings: Env }>) {
        const body = await c.req.json();
        // In real app, validate body with Zod
        const service = new ProductService(c.env);
        try {
            const product = await service.create(body);
            return c.json(product, 201);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
}
