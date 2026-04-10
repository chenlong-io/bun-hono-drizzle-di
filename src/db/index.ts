import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';

const databaseUrl = process.env.DATABASE_URL || 'mysql://root:123456@localhost:3306/app_db';

// 使用 createPool 替代 createConnection，这在 Hono 这种长连接应用中更健壮
const pool = mysql.createPool(databaseUrl);

export const db = drizzle(pool, { schema, mode: 'default' });
