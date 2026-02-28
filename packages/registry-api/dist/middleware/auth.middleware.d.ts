import type { Request, Response, NextFunction } from 'express';
export interface AuthConfig {
    enabled: boolean;
    tenantId?: string;
    audience?: string;
}
export interface AuthUser {
    sub: string;
    roles: string[];
}
/**
 * JWT authentication middleware.
 * In production, this would verify real Entra ID JWTs.
 * For development/testing, it extracts a simple test token or bypasses auth.
 */
export declare function createAuthMiddleware(config: AuthConfig): (req: Request, _res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.middleware.d.ts.map