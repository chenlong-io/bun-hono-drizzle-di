import { migrate } from 'drizzle-orm/mysql2/migrator';
import { db } from './index';

async function main() {
  console.log('🚀 正在执行数据库迁移...');

  try {
    // 默认迁移文件夹路径为 './drizzle'
    await migrate(db, { migrationsFolder: './drizzle' });

    console.log('✅ 迁移成功！');
  } catch (error) {
    console.error('❌ 迁移失败:', error);
    process.exit(1);
  } finally {
    // 脚本执行完后退出
    process.exit(0);
  }
}

main();
