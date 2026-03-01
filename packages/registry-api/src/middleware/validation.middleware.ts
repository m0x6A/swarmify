import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '@swarmify/core';

export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new ValidationError(
          result.error.issues[0]?.message ?? 'Validation failed',
          result.error.issues,
        ),
      );
    }
    req.body = result.data;
    next();
  };
}
