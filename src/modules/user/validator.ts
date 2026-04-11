import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(2, '名字至少 2 个字符'),
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '密码至少 6 个字符'),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
