import { eq, sql } from 'drizzle-orm';
import { createDb, Env } from '../../db';
import { carts, cartItems, products } from '../../db/schema';
import { nanoid } from 'nanoid';

export class CartService {
    private db;

    constructor(env: Env) {
        this.db = createDb(env.DB);
    }

    async syncCart(userId: string, items: { productId: string; quantity: number }[]) {
        // 1. Find or create cart
        let cart = await this.db.select().from(carts).where(eq(carts.user_id, userId)).get();

        if (!cart) {
            const newCartId = nanoid();
            await this.db.insert(carts).values({
                id: newCartId,
                user_id: userId,
            });
            cart = { id: newCartId, user_id: userId, updated_at: new Date() };
        }

        // 2. Replace items (Transaction)
        // We use batch to ensure atomicity
        // Delete all existing items for this cart
        // Insert new items

        const cartId = cart.id;

        await this.db.batch([
            this.db.delete(cartItems).where(eq(cartItems.cart_id, cartId)),
            ...items.map(item =>
                this.db.insert(cartItems).values({
                    id: nanoid(),
                    cart_id: cartId,
                    product_id: item.productId,
                    quantity: item.quantity,
                })
            )
        ]);

        return { success: true, cartId, itemCount: items.length };
    }

    async getCart(userId: string) {
        const cart = await this.db.select().from(carts).where(eq(carts.user_id, userId)).get();
        if (!cart) return null;

        const items = await this.db.select({
            productId: cartItems.product_id,
            quantity: cartItems.quantity,
            price: products.price_cents,
            name: products.name
        })
            .from(cartItems)
            .innerJoin(products, eq(cartItems.product_id, products.id))
            .where(eq(cartItems.cart_id, cart.id))
            .all();

        return { cart, items };
    }
}
