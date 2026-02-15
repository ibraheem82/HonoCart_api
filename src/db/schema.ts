import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
    id: text('id').primaryKey(),
    email: text('email').notNull().unique(),
    role: text('role').default('customer'),
    password_hash: text('password_hash').notNull(),
    created_at: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

export const products = sqliteTable('products', {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    price_cents: integer('price_cents').notNull(),
    inventory_count: integer('inventory_count').default(0),
    // Add metadata or other fields if needed, keeping it minimal as per PRD schema
    name: text('name'), // Added for completeness, though strict PRD schema table didn't explicitly list 'name', it's implied by "Product Catalog". PRD Table just listed: id, slug, price_cents, inventory_count.
    // I will stick to PRD Table columns + name (essential).
    images: text('images', { mode: 'json' }), // For "images": ["url1.jpg"] in API response
});

export const orders = sqliteTable('orders', {
    id: text('id').primaryKey(),
    user_id: text('user_id').references(() => users.id),
    status: text('status').default('pending'), // 'pending', 'paid', 'shipped'
    paystack_reference: text('paystack_reference').unique(),
    total_cents: integer('total_cents'), // Store snapshot of price
    created_at: integer('created_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

export const orderItems = sqliteTable('order_items', {
    id: text('id').primaryKey(),
    order_id: text('order_id').references(() => orders.id),
    product_id: text('product_id').references(() => products.id),
    quantity: integer('quantity').notNull(),
    price_at_purchase: integer('price_at_purchase').notNull(),
});

export const carts = sqliteTable('carts', {
    id: text('id').primaryKey(),
    user_id: text('user_id').references(() => users.id), // Nullable for anonymous? PRD says auth cart in D1.
    updated_at: integer('updated_at', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`),
});

export const cartItems = sqliteTable('cart_items', {
    id: text('id').primaryKey(),
    cart_id: text('cart_id').references(() => carts.id),
    product_id: text('product_id').references(() => products.id),
    quantity: integer('quantity').notNull(),
});
