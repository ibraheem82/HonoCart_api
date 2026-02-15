import { Context } from 'hono';
import { CheckoutService } from './checkout.service';
import { AppContext } from '../../types';

export class CheckoutController {

    static async initialize(c: Context<AppContext>) {
        const user = c.get('user');
        const body = await c.req.json();

        if (!body.email) {
            return c.json({ error: 'Email is required' }, 400);
        }

        const service = new CheckoutService(c.env);

        try {
            const result = await service.initializeTransaction(user.sub, body.email, body.currency);
            return c.json(result);
        } catch (e: any) {
            return c.json({ error: e.message }, 400);
        }
    }
}
