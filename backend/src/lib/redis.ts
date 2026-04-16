import { createClient, type RedisClientType } from 'redis';
import { env } from '../config/env.js';

let client: RedisClientType | undefined;

/** Cliente Redis opcional: si falla la conexión, las rutas siguen funcionando sin caché. */
export async function getRedis(): Promise<RedisClientType | undefined> {
  if (!env.REDIS_URL) return undefined;
  if (client) return client;
  try {
    const c = createClient({ url: env.REDIS_URL });
    c.on('error', () => {
      /* Evita tumbar el proceso; solo degrada caché */
    });
    await c.connect();
    client = c as RedisClientType;
    return client;
  } catch {
    return undefined;
  }
}
