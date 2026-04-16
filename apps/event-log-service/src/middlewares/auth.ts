import type { Context, Next } from 'hono';
import { ApiKeyService } from '../services/apiKey.service.js';
import { AuthError } from '../lib/error.js';

export function auth(apiKeyService: ApiKeyService) {
  return async (c: Context, next: Next) => {
    const reqApiKey = c.req.header('X-API-KEY');
    if (!reqApiKey) {
      throw new AuthError('API Key is required');
    }
    const key = await apiKeyService.isKeyValid(reqApiKey);
    if (!key.valid) {
      throw new AuthError('API Key is invalid');
    }

    c.set('serviceName', key.data);
    await next();
  };
}
