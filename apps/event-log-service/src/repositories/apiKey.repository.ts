import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema.js';
import { apiKeys } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export class ApiKeyRepository {
  constructor(private db: NodePgDatabase<typeof schema>) {}

  async getKeyByHash(key: string) {
    return await this.db.select().from(apiKeys).where(eq(apiKeys.keyHash, key));
  }
}
