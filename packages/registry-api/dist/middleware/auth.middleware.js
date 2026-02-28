import { UnauthorizedError } from '@agenthub/core';
/**
 * JWT authentication middleware.
 * In production, this would verify real Entra ID JWTs.
 * For development/testing, it extracts a simple test token or bypasses auth.
 */
export function createAuthMiddleware(config) {
    return (req, _res, next) => {
        if (!config.enabled) {
            // Auth disabled — assign a default test user
            req.user = {
                sub: 'test-user',
                roles: ['AgentHub.Admin'],
            };
            return next();
        }
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return next(new UnauthorizedError('Missing or invalid Authorization header'));
        }
        const token = authHeader.slice(7);
        if (!token) {
            return next(new UnauthorizedError('Empty token'));
        }
        // In production, verify JWT with Entra ID.
        // For now, accept any non-empty token and use the token as user ID.
        req.user = {
            sub: token,
            roles: ['AgentHub.Contributor'],
        };
        next();
    };
}
//# sourceMappingURL=auth.middleware.js.map