import { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { type PinoLogger } from 'hono-pino';
import { Result } from '@/common/reponse-result';

export const errorHandler = (err: Error, c: Context<{ Variables: { logger: PinoLogger } }>) => {
  const pino = c.get('logger');
  pino.error({ err }, `[Error] ${c.req.method} ${c.req.url}`);

  if (err instanceof HTTPException) {
    return c.json(Result.error(err.message, err.status), err.status);
  }

  return c.json(Result.error(err.message || 'Internal Server Error', 500), 500);
};
