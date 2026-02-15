import { Context } from 'hono';
import { WebhookService } from './webhooks.service';
import { Env } from '../../db/index';

export class WebhookController {

    static async handlePaystack(c: Context<{ Bindings: Env }>) {
        const signature = c.req.header('x-paystack-signature');
        const bodyText = await c.req.text();

        if (!signature) {
            return c.json({ error: 'No signature' }, 401);
        }

        const service = new WebhookService(c.env);
        if (!await service.verifySignature(bodyText, signature)) {
            return c.json({ error: 'Invalid signature' }, 401);
        }

        const body = JSON.parse(bodyText);
        await service.handleEvent(body.event, body.data);

        return c.json({ status: true });
    }
}
