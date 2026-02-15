import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { AppContext } from './types';

// Imports a custom TypeScript type definition. This ensures that throughout your app, you get autocomplete and type checking for your specific environment variables (Bindings) or context variables (Variables).
const app = new Hono<AppContext>();

app.use('*', logger());
// Automatically formats JSON responses with indentation so they are easier for humans to read when testing the API.
app.use('*', prettyJSON());
app.use('*', cors());

app.get('/', (c) => {
  return c.text('HonoCart API is running!');
});

import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/products/products.routes';
import cartRoutes from './modules/cart/cart.routes';
import checkoutRoutes from './modules/checkout/checkout.routes';
import webhookRoutes from './modules/webhooks/webhooks.routes';

app.route('/auth', authRoutes);
app.route('/products', productRoutes);
app.route('/cart', cartRoutes);
app.route('/checkout', checkoutRoutes);
app.route('/webhooks', webhookRoutes);

export default app;
