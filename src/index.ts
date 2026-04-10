import 'reflect-metadata';
import { Hono } from 'hono';
import { type PinoLogger } from 'hono-pino';
import { pinoMiddleware } from '@/middleware/pino.middleware';
import { corsMiddleware } from '@/middleware/cors.middleware';
import { errorHandler } from '@/middleware/error.middleware';
import userRouter from '@/modules/user';

const app = new Hono<{ Variables: { logger: PinoLogger } }>().basePath('/api');

// 注册中间件
app.use('*', pinoMiddleware());
app.use('/api/*', corsMiddleware());

// 注册路由模块
app.route('/users', userRouter);

app.onError(errorHandler);

export default {
  port: process.env.PORT || 3000,
  fetch: app.fetch,
};
