import { Context } from 'hono';
import { CartService } from './cart.service';
import { AppContext } from '../../types';

export class CartController {

    static async sync(c: Context<AppContext>) {
        const user = c.get('user');
        const body = await c.req.json();

        if (!body.items || !Array.isArray(body.items)) {
            return c.json({ error: 'Invalid items array' }, 400);
        }

        const service = new CartService(c.env);
        const result = await service.syncCart(user.sub, body.items);

        return c.json(result);
    }
}
