import { ValidationError } from '@agenthub/core';
export function validateBody(schema) {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            return next(new ValidationError(result.error.issues[0]?.message ?? 'Validation failed', result.error.issues));
        }
        req.body = result.data;
        next();
    };
}
//# sourceMappingURL=validation.middleware.js.map