import { Hono } from 'hono';
import { ProductController } from './products.controller';
import { authMiddleware, adminMiddleware } from '../../middleware/auth';
import { Env } from '../../db/index';

const productRoutes = new Hono<{ Bindings: Env }>();

// Public Routes
productRoutes.get('/', ProductController.list);
productRoutes.get('/:id', ProductController.get);

// Admin Routes
// We mount this under /products/admin or handled in index.ts
// PRD says: POST /admin/products.
// We can define it here and mount app.route('/admin/products', ...) in index.ts?
// Or just:
productRoutes.post('/', authMiddleware, adminMiddleware, ProductController.create);

export default productRoutes;
