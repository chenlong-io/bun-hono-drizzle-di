import { singleton } from 'tsyringe';
import { UserRepository } from '../user/user.model';
import { HTTPException } from 'hono/http-exception';
import { sign } from 'hono/jwt';
import { RegisterDto, LoginDto } from './validator';

@singleton()
export class AuthService {
  private readonly jwtSecret = process.env.JWT_SECRET || 'your-default-secret';

  constructor(private readonly userRepository: UserRepository) {}

  /**
   * 注册
   */
  async register(data: RegisterDto) {
    // 检查邮箱是否已存在
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new HTTPException(400, { message: '该邮箱已被注册' });
    }

    // 密码加密 (使用 Bun 内置方法)
    const hashedPassword = await Bun.password.hash(data.password);

    // 创建用户
    return await this.userRepository.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
    });
  }

  /**
   * 登录
   */
  async login(data: LoginDto) {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user || !user.password) {
      throw new HTTPException(401, { message: '账号或密码错误' });
    }

    // 验证密码
    const isPasswordValid = await Bun.password.verify(data.password, user.password);
    if (!isPasswordValid) {
      throw new HTTPException(401, { message: '账号或密码错误' });
    }

    // 生成 JWT
    const payload = {
      sub: user.id,
      name: user.name,
      email: user.email,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 24h 有效期
    };

    const token = await sign(payload, this.jwtSecret, 'HS256');

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
