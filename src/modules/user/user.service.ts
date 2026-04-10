import { singleton } from 'tsyringe';
import { UserRepository } from './user.model';
import { HTTPException } from 'hono/http-exception';

@singleton()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getAllUsers() {
    return await this.userRepository.findAll();
  }

  async createUser(data: { name: string; email: string }) {
    // 业务校验：检查邮箱是否已存在
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new HTTPException(400, { message: '该邮箱已被注册' });
    }

    return await this.userRepository.create(data);
  }
}
