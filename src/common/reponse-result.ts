export class Result<T = any> {
  code: number;
  data: T | null;
  message: string;

  private constructor(code: number, message: string, data: T | null = null) {
    this.code = code;
    this.message = message;
    this.data = data;
  }

  static success<T>(data: T, message: string = 'success'): Result<T> {
    return new Result(200, message, data);
  }

  static error(message: string, code: number = 500): Result<null> {
    return new Result(code, message, null);
  }
}
