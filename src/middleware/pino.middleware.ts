import { pinoLogger } from 'hono-pino';
import { logger } from '@/common/logger';

export const pinoMiddleware = () => 
  pinoLogger({
    pino: logger,
    http: {
      reqId: () => crypto.randomUUID(),
    },
  });
