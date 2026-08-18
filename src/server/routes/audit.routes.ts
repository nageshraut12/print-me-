import { Router, Request, Response } from 'express';
import { db } from '../db/memory-db.js';

export const auditRouter = Router();

// Get Ephemeral Audit Logs
auditRouter.get('/logs', (req: Request, res: Response): any => {
  const shopId = req.query.shopId as string | undefined;
  const logs = db.getAuditLogs(shopId);
  return res.json(logs);
});

// Get System Health & Privacy Stats
auditRouter.get('/stats', (_req: Request, res: Response): any => {
  const stats = db.getSystemStats();
  return res.json(stats);
});
