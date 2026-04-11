import { Hono } from 'hono';
import { validator } from '@/middleware/validator.middleware';
import { container } from 'tsyringe';
import { createUserSchema } from './validator';
import { UserController } from './user.controller';
import { type PinoLogger } from 'hono-pino';

const userRouter = new Hono<{ Variables: { logger: PinoLogger } }>();

// 解析 UserController 实例
const userController = container.resolve(UserController);

// 创建用户 - 带有请求体验证
userRouter.post('/', validator('form', createUserSchema), async (c) => {
  const data = c.req.valid('form');
  return userController.createUser(c, data);
});

// 获取用户列表
userRouter.get('/', (c) => userController.getAllUsers(c));

export default userRouter;
