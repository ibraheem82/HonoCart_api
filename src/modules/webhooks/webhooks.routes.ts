import { Hono } from 'hono';
import { WebhookController } from './webhooks.controller';
import { Env } from '../../db/index';

const webhookRoutes = new Hono<{ Bindings: Env }>();

webhookRoutes.post('/paystack', WebhookController.handlePaystack);

export default webhookRoutes;
