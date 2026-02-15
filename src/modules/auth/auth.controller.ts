import { Context } from 'hono';
import { AuthService } from './auth.service';
import { loginSchema, registerSchema } from './auth.dto';
import { Env } from '../../db/index';

export class AuthController {

    static async register(c: Context<{ Bindings: Env }>) {
        const body = await c.req.json();
        const result = registerSchema.safeParse(body);

        if (!result.success) {
            return c.json({ error: 'Invalid input', details: result.error.errors }, 400);
        }

        try {
            const authService = new AuthService(c.env);
            const user = await authService.register(result.data);
            return c.json(user, 201);
        } catch (err: any) {
            if (err.message === 'User already exists') {
                return c.json({ error: err.message }, 409);
            }
            console.error(err);
            return c.json({ error: 'Internal Server Error' }, 500);
        }
    }

    static async login(c: Context<{ Bindings: Env }>) {
        const body = await c.req.json();
        const result = loginSchema.safeParse(body);

        if (!result.success) {
            return c.json({ error: 'Invalid input', details: result.error.errors }, 400);
        }

        try {
            const authService = new AuthService(c.env);
            const data = await authService.login(result.data);
            return c.json(data);
        } catch (err: any) {
            return c.json({ error: 'Invalid credentials' }, 401);
        }
    }
}
