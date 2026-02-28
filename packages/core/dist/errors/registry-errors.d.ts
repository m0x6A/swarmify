export declare class RegistryError extends Error {
    readonly code: string;
    readonly statusCode: number;
    readonly details?: unknown | undefined;
    constructor(message: string, code: string, statusCode: number, details?: unknown | undefined);
}
export declare class NotFoundError extends RegistryError {
    constructor(resource: string, id: string);
}
export declare class ConflictError extends RegistryError {
    constructor(message: string);
}
export declare class ValidationError extends RegistryError {
    constructor(message: string, details?: unknown);
}
export declare class ForbiddenError extends RegistryError {
    constructor(message?: string);
}
export declare class UnauthorizedError extends RegistryError {
    constructor(message?: string);
}
//# sourceMappingURL=registry-errors.d.ts.map