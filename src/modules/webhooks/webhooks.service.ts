import { eq } from 'drizzle-orm';
import { createDb, Env } from '../../db';
import { orders } from '../../db/schema';
// Helper to convert hex string to ArrayBuffer
function hexToBuffer(hex: string): ArrayBuffer {
    const tokens = hex.match(/.{1,2}/g) || [];
    const buffer = new Uint8Array(tokens.map(token => parseInt(token, 16)));
    return buffer.buffer;
}

export class WebhookService {
    private db;
    private env;

    constructor(env: Env) {
        this.db = createDb(env.DB);
        this.env = env;
    }

    async verifySignature(body: string, signature: string) {
        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey(
            'raw',
            encoder.encode(this.env.PAYSTACK_SECRET_KEY),
            { name: 'HMAC', hash: 'SHA-512' },
            false,
            ['verify']
        );

        const verified = await crypto.subtle.verify(
            'HMAC',
            key,
            hexToBuffer(signature),
            encoder.encode(body)
        );

        return verified;
    }

    async handleEvent(event: string, data: any) {
        if (event === 'charge.success') {
            const reference = data.reference;

            // Update order status
            await this.db.update(orders)
                .set({ status: 'paid' })
                .where(eq(orders.paystack_reference, reference));

            console.log(`Order ${reference} paid.`);
        }
    }
}
