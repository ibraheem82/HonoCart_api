import { eq } from 'drizzle-orm';
import { createDb, Env } from '../../db';
import { carts, cartItems, products, orders, orderItems } from '../../db/schema';
import { nanoid } from 'nanoid';
import { CartService } from '../cart/cart.service';

export class CheckoutService {
    private db;
    private env;

    constructor(env: Env) {
        this.db = createDb(env.DB);
        this.env = env;
    }

    async initializeTransaction(userId: string, email: string, currency: string = 'NGN') {
        // 1. Get Cart
        const cartService = new CartService(this.env);
        const cartData = await cartService.getCart(userId);

        if (!cartData || cartData.items.length === 0) {
            throw new Error('Cart is empty');
        }

        // 2. Calculate Total (Server-side)
        let totalCents = 0;
        const orderItemsData: any[] = [];

        for (const item of cartData.items) {
            // Price is already joined in getCart, but strictly we should query products table again to be safe? 
            // getCart joined it, so it is fresh enough.
            totalCents += item.price * item.quantity;
            orderItemsData.push({
                product_id: item.productId,
                quantity: item.quantity,
                price_at_purchase: item.price
            });
        }

        // 3. Initialize Paystack
        const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${this.env.PAYSTACK_SECRET_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                amount: totalCents,
                currency,
                // callback_url: ...
                metadata: {
                    user_id: userId,
                    cart_id: cartData.cart.id
                }
            })
        });

        const paystackData: any = await paystackResponse.json();

        if (!paystackData.status) {
            throw new Error('Paystack initialization failed: ' + paystackData.message);
        }

        const { authorization_url, access_code, reference } = paystackData.data;

        // 4. Create Pending Order (Transaction)
        const orderId = nanoid();

        await this.db.batch([
            this.db.insert(orders).values({
                id: orderId,
                user_id: userId,
                status: 'pending',
                paystack_reference: reference,
                total_cents: totalCents,
            }),
            ...orderItemsData.map(item =>
                this.db.insert(orderItems).values({
                    id: nanoid(),
                    order_id: orderId,
                    ...item
                })
            )
        ]);

        return {
            status: true,
            message: "Authorization URL created",
            data: { authorization_url, access_code, reference }
        };
    }
}
