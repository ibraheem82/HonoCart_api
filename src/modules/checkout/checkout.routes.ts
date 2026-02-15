import { Hono } from 'hono';
import { CheckoutController } from './checkout.controller';
import { authMiddleware } from '../../middleware/auth';
import { Env } from '../../db/index';

const checkoutRoutes = new Hono<{ Bindings: Env }>();

checkoutRoutes.use('*', authMiddleware);
checkoutRoutes.post('/initialize', CheckoutController.initialize);

export default checkoutRoutes;
