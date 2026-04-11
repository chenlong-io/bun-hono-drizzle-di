import { singleton } from 'tsyringe';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';

@singleton()
export class UserRepository {
  async findAll() {
    return await db.select().from(users);
  }

  async findByEmail(email: string) {
    const results = await db.select().from(users).where(eq(users.email, email));
    return results[0] || null;
  }

  async create(data: { name: string; email: string; password: string }) {
    return await db.insert(users).values(data);
  }
}
