import { Router } from 'express';
/**
 * SignalR/Web PubSub negotiation endpoint.
 * In production, this would generate a real SignalR connection token.
 */
export function createNegotiateRouter() {
    const router = Router();
    router.post('/negotiate', (_req, res) => {
        // In production, this calls Azure SignalR/Web PubSub to get a connection token
        res.json({
            url: 'wss://agenthub-signalr.service.signalr.net/client',
            accessToken: 'placeholder-signalr-token',
        });
    });
    return router;
}
//# sourceMappingURL=negotiate.router.js.map