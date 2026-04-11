/**
 * 免登录白名单
 * 匹配这些开头的路径将不进行 JWT 鉴权
 */
export const WHITELIST = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/public',
];

/**
 * 检查路径是否在白名单中
 */
export const isWhitelisted = (path: string): boolean => {
  return WHITELIST.some(item => path.startsWith(item));
};
