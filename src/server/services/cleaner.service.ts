import cron from 'node-cron';
import { db } from '../db/memory-db.js';
import { ShredderService } from './shredder.service.js';
import { getIO } from '../sockets/handler.js';

export class CleanerService {
  private static isRunning = false;

  public static start() {
    if (this.isRunning) return;
    this.isRunning = true;

    console.log('[Cleaner] Privacy Auto-Purge service active (15-second intervals).');

    cron.schedule('*/15 * * * * *', async () => {
      await this.runPurgeSweep();
    });
  }

  public static async runPurgeSweep() {
    const expired = db.getExpiredSessions();
    if (expired.length === 0) return;

    for (const session of expired) {
      console.log(`[Cleaner] Auto-expiring batch session ${session.id} (Token: ${session.printToken}).`);

      let totalDuration = 0;
      let totalPasses = 0;

      for (const doc of session.documents) {
        const shredRes = await ShredderService.shredFile(doc.encryptedFilePath);
        totalDuration += shredRes.durationMs;
        totalPasses = Math.max(totalPasses, shredRes.passesCompleted);
      }

      db.purgeSession(session.id, totalDuration);

      db.addAuditLog({
        jobId: session.id,
        shopId: session.shopId,
        eventType: 'SESSION_EXPIRED',
        details: `10-minute timeout auto-purge: ${session.documents.length} document(s) shredded with ${totalPasses} passes in ${totalDuration}ms.`,
        shredPasses: totalPasses,
      });

      try {
        const io = getIO();
        if (io) {
          io.to(`session_${session.id}`).emit('job-shredded', {
            jobId: session.id,
            status: 'SHREDDED',
            reason: 'TIMEOUT_AUTO_PURGE',
            message: "Your data is deleted successfully. NOW YOU'RE SAFE!",
            timestamp: Date.now(),
            totalDurationMs: totalDuration,
          });
          io.to(`shop_${session.shopId}`).emit('job-updated', {
            jobId: session.id,
            status: 'EXPIRED',
          });
        }
      } catch (err) {
        console.warn('[Cleaner] Socket notification error:', err);
      }
    }
  }
}
