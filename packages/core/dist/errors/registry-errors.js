export class RegistryError extends Error {
    code;
    statusCode;
    details;
    constructor(message, code, statusCode, details) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'RegistryError';
    }
}
export class NotFoundError extends RegistryError {
    constructor(resource, id) {
        super(`${resource} with id '${id}' not found`, 'NOT_FOUND', 404);
        this.name = 'NotFoundError';
    }
}
export class ConflictError extends RegistryError {
    constructor(message) {
        super(message, 'CONFLICT', 409);
        this.name = 'ConflictError';
    }
}
export class ValidationError extends RegistryError {
    constructor(message, details) {
        super(message, 'VALIDATION_ERROR', 400, details);
        this.name = 'ValidationError';
    }
}
export class ForbiddenError extends RegistryError {
    constructor(message = 'Forbidden') {
        super(message, 'FORBIDDEN', 403);
        this.name = 'ForbiddenError';
    }
}
export class UnauthorizedError extends RegistryError {
    constructor(message = 'Unauthorized') {
        super(message, 'UNAUTHORIZED', 401);
        this.name = 'UnauthorizedError';
    }
}
//# sourceMappingURL=registry-errors.js.map