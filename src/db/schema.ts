import { mysqlTable, serial, varchar, timestamp, decimal, tinyint } from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = mysqlTable('orders', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  orderNo: varchar('order_no', { length: 255 }).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(), // 金额
  status: tinyint('status').notNull().default(0), // 订单状态 0:待支付,1:已支付,2:已发货,3:已完成
  createdAt: timestamp('created_at').defaultNow(),
});
