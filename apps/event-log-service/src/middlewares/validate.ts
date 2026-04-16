import type { Context, Next } from 'hono';
import { ZodType } from 'zod';
import { ValidationError } from '../lib/error.js';

export function validate(source: 'json' | 'query', schema: ZodType) {
  return async (c: Context, next: Next) => {
    const data = source === 'json' ? await c.req.json() : c.req.query();
    const result = schema.safeParse(data);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));

      throw new ValidationError('Invalid request', details);
    }

    c.set('validatedData', result.data);
    await next();
  };
}
