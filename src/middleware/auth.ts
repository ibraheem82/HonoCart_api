import { Context, Next } from 'hono';
import { verify } from 'hono/jwt';
import { AppContext } from '../types';

export const authMiddleware = async (c: Context<AppContext>, next: Next) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    try {
        const payload = await verify(token, c.env.JWT_SECRET, 'HS256');
        c.set('user', {
            sub: payload.sub as string,
            email: payload.email as string,
            role: payload.role as string
        });
        await next();
    } catch (err) {
        return c.json({ error: 'Unauthorized' }, 401);
    }
};

export const adminMiddleware = async (c: Context<AppContext>, next: Next) => {
    const user = c.get('user');
    if (user?.role !== 'admin') {
        return c.json({ error: 'Forbidden' }, 403);
    }
    await next();
};
