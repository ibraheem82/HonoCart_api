import { eq } from 'drizzle-orm';
import { hash, compare } from 'bcryptjs';
import { sign } from 'hono/jwt';
import { createDb, Env } from '../../db';
import { users } from '../../db/schema';
import { LoginDto, RegisterDto } from './auth.dto';
import { nanoid } from 'nanoid';

export class AuthService {
    private db;
    private env;

    constructor(env: Env) { // Pass full Env to access DB and Secrets
        this.db = createDb(env.DB);
        this.env = env;
    }

    async register(dto: RegisterDto) {
        const existing = await this.db.select().from(users).where(eq(users.email, dto.email)).get();
        if (existing) {
            throw new Error('User already exists');
        }

        const passwordHash = await hash(dto.password, 10);
        const id = nanoid();

        await this.db.insert(users).values({
            id,
            email: dto.email,
            password_hash: passwordHash,
            role: 'customer', // Default role
        });

        return { id, email: dto.email };
    }

    async login(dto: LoginDto) {
        const user = await this.db.select().from(users).where(eq(users.email, dto.email)).get();
        if (!user) {
            throw new Error('Invalid credentials');
        }

        const valid = await compare(dto.password, user.password_hash);
        if (!valid) {
            throw new Error('Invalid credentials');
        }

        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
        };

        const token = await sign(payload, this.env.JWT_SECRET);
        return { token, user: { id: user.id, email: user.email, role: user.role } };
    }
}
