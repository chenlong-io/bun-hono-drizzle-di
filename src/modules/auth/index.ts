import { Hono } from 'hono';
import { validator } from '@/middleware/validator.middleware';
import { container } from 'tsyringe';
import { AuthController } from './auth.controller';
import { registerSchema, loginSchema } from './validator';

const authRouter = new Hono();

// 解析 AuthController 实例
const authController = container.resolve(AuthController);

// 注册
authRouter.post('/register', validator('json', registerSchema), async (c) => {
  const data = c.req.valid('json');
  return authController.register(c, data);
});

// 登录
authRouter.post('/login', validator('json', loginSchema), async (c) => {
  const data = c.req.valid('json');
  return authController.login(c, data);
});

export default authRouter;
