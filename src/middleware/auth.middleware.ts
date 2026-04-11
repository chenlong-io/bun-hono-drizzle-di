import { Context, Next } from 'hono';
import { verify } from 'hono/jwt';
import { isWhitelisted } from '@/common/whitelist';
import { Result } from '@/common/reponse-result';

/**
 * JWT 鉴权中间件
 */
export const authMiddleware = async (c: Context, next: Next) => {
  const path = c.req.path;

  // 1. 检查白名单
  if (isWhitelisted(path)) {
    return await next();
  }

  // 2. 获取并验证 Token
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json(Result.error('未授权，请先登录', 401), 401);
  }

  const token = authHeader.split(' ')[1];
  const jwtSecret = process.env.JWT_SECRET!;

  try {
    const payload = await verify(token, jwtSecret, 'HS256');
    // 将解析出的用户信息存入 context
    c.set('user', payload);
    return await next();
  } catch (error) {
    return c.json(Result.error('Token 无效或已过期', 401), 401);
  }
};
