import { injectable, inject } from 'tsyringe';
import { Context } from 'hono';
import { UserService } from './user.service';
import { Result } from '@/common/reponse-result';
import { type PinoLogger } from 'hono-pino';
import { z } from 'zod';
import { createUserSchema } from './validator';

type CreateUserDto = z.infer<typeof createUserSchema>;

@injectable()
export class UserController {
  constructor(@inject(UserService) private userService: UserService) {}

  public async createUser(c: Context<{ Variables: { logger: PinoLogger } }>, data: CreateUserDto) {
    await this.userService.createUser(data);
    return c.json(Result.success(data, '用户创建成功'), 201);
  }

  public async getAllUsers(c: Context<{ Variables: { logger: PinoLogger } }>) {
    const allUsers = await this.userService.getAllUsers();
    return c.json(Result.success(allUsers));
  }
}
