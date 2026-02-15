import { Hono } from 'hono';
import { CartController } from './cart.controller';
import { authMiddleware } from '../../middleware/auth';
import { Env } from '../../db/index';

const cartRoutes = new Hono<{ Bindings: Env }>();

cartRoutes.use('*', authMiddleware);
cartRoutes.put('/', CartController.sync);

export default cartRoutes;
