import { Hono } from 'hono';
import { AuthController } from './auth.controller';
import { Env } from '../../db/index';

const authRoutes = new Hono<{ Bindings: Env }>();

authRoutes.post('/register', AuthController.register);
authRoutes.post('/login', AuthController.login);

export default authRoutes;
