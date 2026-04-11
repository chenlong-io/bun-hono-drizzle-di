import pino from 'pino';

const isProd = process.env.NODE_ENV === 'production';

// 创建 Pino 记录器
export const logger = pino({
  level: isProd ? 'error' : 'debug',
  transport: isProd
    ? {
        targets: [
          {
            target: 'pino-roll',
            options: {
              file: './logs/error.log',
              size: '10m', // 单个文件 10MB 切分
              frequency: 'daily', // 每天切分一次
              limit: { count: 7 }, // 保留最近 7 个旧日志文件
              mkdir: true,
            },
            level: 'error',
          },
          {
            target: 'pino/file', // 生产环境也可以在控制台输出 JSON
            options: { destination: 1 }, // stdout
          },
        ],
      }
    : {
        target: 'pino-pretty',
        options: {
          colorize: true,
        },
      },
});
