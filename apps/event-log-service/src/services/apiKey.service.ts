import { createHash } from 'crypto';
import type { ApiKeyRepository } from '../repositories/apiKey.repository.js';

export class ApiKeyService {
  constructor(private apiKeyRepository: ApiKeyRepository) {}

  async isKeyValid(key: string) {
    const hashed = createHash('sha256').update(key).digest('hex');
    const res = await this.apiKeyRepository.getKeyByHash(hashed);
    if (res.length === 0) {
      return {
        valid: false,
        data: 'Key is not found',
      };
    }

    return {
      valid: true,
      data: res[0].serviceName,
    };
  }
}
