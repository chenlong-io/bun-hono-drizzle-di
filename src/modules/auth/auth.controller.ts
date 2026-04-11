import { injectable, inject } from 'tsyringe';
import { Context } from 'hono';
import { AuthService } from './auth.service';
import { Result } from '@/common/reponse-result';
import { RegisterDto, LoginDto } from './validator';

@injectable()
export class AuthController {
  constructor(@inject(AuthService) private authService: AuthService) {}

  /**
   * 注册
   */
  public async register(c: Context, data: RegisterDto) {
    await this.authService.register(data);
    return c.json(Result.success(null, '注册成功'), 201);
  }

  /**
   * 登录
   */
  public async login(c: Context, data: LoginDto) {
    const result = await this.authService.login(data);
    return c.json(Result.success(result, '登录成功'));
  }
}
