import { zValidator } from '@hono/zod-validator';
import { Result } from '@/common/reponse-result';
import { ValidationTargets } from 'hono';
import { ZodSchema } from 'zod';

/**
 * 自定义 Zod 验证器
 * 自动将 Zod 错误格式化为 Result.error 格式的响应
 * 返回错误格式：{ code: 400, message: '字段1: 消息1; 字段2: 消息2', data: null }
 * @param target 验证目标
 * @param schema Zod 验证规则
 * @returns Hono 验证器
 */
export const validator = <T extends ZodSchema, Target extends keyof ValidationTargets>(target: Target, schema: T) =>
  zValidator(target, schema, (result, c) => {
    if (!result.success) {
      // 格式化错误信息：字段1: 消息1; 字段2: 消息2
      const message = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');

      return c.json(Result.error(message, 400), 400);
    }
  });
