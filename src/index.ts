import 'reflect-metadata';
import { Hono } from 'hono';
import { type PinoLogger } from 'hono-pino';
import { pinoMiddleware } from '@/middleware/pino.middleware';
import { corsMiddleware } from '@/middleware/cors.middleware';
import { authMiddleware } from '@/middleware/auth.middleware';
import { errorHandler } from '@/middleware/error.middleware';
import userRouter from '@/modules/user';
import authRouter from '@/modules/auth';

const app = new Hono<{ Variables: { logger: PinoLogger; user?: any } }>().basePath('/api');

// 注册中间件
app.use('*', pinoMiddleware());
app.use('/api/*', corsMiddleware());
app.use('/api/*', authMiddleware);

// 注册路由模块
app.route('/auth', authRouter);
app.route('/users', userRouter);

app.onError(errorHandler);

export default {
  port: process.env.PORT || 3000,
  fetch: app.fetch,
};
