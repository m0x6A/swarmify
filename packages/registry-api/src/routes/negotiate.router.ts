import { Router, type Request, type Response } from 'express';

/**
 * SignalR/Web PubSub negotiation endpoint.
 * In production, this would generate a real SignalR connection token.
 */
export function createNegotiateRouter(): Router {
  const router = Router();

  router.post('/negotiate', (_req: Request, res: Response) => {
    // In production, this calls Azure SignalR/Web PubSub to get a connection token
    res.json({
      url: 'wss://swarmify-signalr.service.signalr.net/client',
      accessToken: 'placeholder-signalr-token',
    });
  });

  return router;
}
