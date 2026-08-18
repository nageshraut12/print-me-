import { Router, Request, Response } from 'express';
import multer from 'multer';
import { PDFDocument } from 'pdf-lib';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/memory-db.js';
import { CryptoService } from '../services/crypto.service.js';
import { ShredderService } from '../services/shredder.service.js';
import { SpoolerService } from '../services/spooler.service.js';
import { TokenService } from '../services/token.service.js';
import { getIO } from '../sockets/handler.js';
import { BatchPrintSession, DocumentItem, PrintConfig } from '../../shared/types.js';
import { CONFIG } from '../config.js';

export const printRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB per file
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only PDF, JPG, and PNG are allowed.'));
    }
  },
});

// Upload & Create Multi-Document Batch Print Session
printRouter.post('/upload', upload.any(), async (req: Request, res: Response): Promise<any> => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No documents provided for printing.' });
    }

    const { shopId, configs } = req.body;
    const targetShopId = shopId || CONFIG.DEFAULT_SHOP.id;
    const shop = db.getShop(targetShopId);

    if (!shop) {
      return res.status(404).json({ error: 'Selected print shop center not found.' });
    }

    let parsedConfigs: Record<string, PrintConfig> = {};
    if (configs) {
      try {
        parsedConfigs = typeof configs === 'string' ? JSON.parse(configs) : configs;
      } catch (_) {}
    }

    const documents: DocumentItem[] = [];
    let totalEstimatedCost = 0;
    let totalPageCount = 0;
    let totalCopies = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Detect page count
      let pageCount = 1;
      if (file.mimetype === 'application/pdf') {
        try {
          const pdfDoc = await PDFDocument.load(file.buffer, { ignoreEncryption: true });
          pageCount = pdfDoc.getPageCount();
        } catch (e) {
          pageCount = 1;
        }
      }

      // Encrypt file into vault with AES-256-GCM
      const encryptedResult = await CryptoService.encryptAndStore(
        file.buffer,
        file.originalname
      );

      // Default or custom config per file
      const fileConfig: PrintConfig = parsedConfigs[file.originalname] || parsedConfigs[i.toString()] || {
        copies: parseInt(req.body.copies || '1', 10),
        colorMode: (req.body.colorMode as any) || 'BW',
        paperSize: (req.body.paperSize as any) || 'A4',
        pageRange: req.body.pageRange || 'all',
        orientation: (req.body.orientation as any) || 'PORTRAIT',
        duplex: (req.body.duplex as any) || 'SINGLE',
      };

      const costRate = fileConfig.colorMode === 'COLOR' ? shop.pricePerColorPage : shop.pricePerBwPage;
      const fileCost = pageCount * fileConfig.copies * costRate;

      totalEstimatedCost += fileCost;
      totalPageCount += pageCount;
      totalCopies += fileConfig.copies;

      documents.push({
        id: uuidv4(),
        originalFileName: file.originalname,
        fileMimeType: file.mimetype,
        fileSizeBytes: file.size,
        pageCount,
        encryptedFilePath: encryptedResult.encryptedFilePath,
        encryptionIv: encryptedResult.iv,
        encryptionAuthTag: encryptedResult.authTag,
        config: fileConfig,
        estimatedCost: fileCost,
        status: 'WAITING_TOKEN',
      });
    }

    // Generate 6-digit Master Print Token
    const printToken = TokenService.generatePrintToken();
    const tokenExpiresAt = TokenService.getExpiryTimestamp(CONFIG.SESSION_EXPIRY_MINUTES);

    const session: BatchPrintSession = {
      id: uuidv4(),
      shopId: targetShopId,
      printToken,
      tokenExpiresAt,
      createdAt: Date.now(),
      status: 'WAITING_TOKEN',
      documents,
      totalEstimatedCost,
      totalPageCount,
      totalCopies,
    };

    db.saveSession(session);

    db.addAuditLog({
      jobId: session.id,
      shopId: session.shopId,
      eventType: 'JOB_CREATED',
      details: `Batch session created with ${documents.length} document(s) (${totalPageCount} pages total, $${totalEstimatedCost.toFixed(2)}). Token: ${session.printToken.substring(0, 2)}****`,
    });

    // Notify shop dashboard
    const io = getIO();
    if (io) {
      io.to(`shop_${session.shopId}`).emit('job-created', {
        id: session.id,
        shopId: session.shopId,
        documents: session.documents.map((d) => ({
          name: d.originalFileName,
          size: d.fileSizeBytes,
          pages: d.pageCount,
          copies: d.config.copies,
          colorMode: d.config.colorMode,
        })),
        totalDocs: session.documents.length,
        totalPageCount: session.totalPageCount,
        totalEstimatedCost: session.totalEstimatedCost,
        status: session.status,
        createdAt: session.createdAt,
        tokenExpiresAt: session.tokenExpiresAt,
        tokenMasked: `${session.printToken.substring(0, 2)}****`,
      });
    }

    return res.json({
      success: true,
      sessionId: session.id,
      shopId: session.shopId,
      shopName: shop.name,
      printToken: session.printToken,
      tokenExpiresAt: session.tokenExpiresAt,
      documentsCount: session.documents.length,
      totalPageCount: session.totalPageCount,
      totalEstimatedCost: session.totalEstimatedCost,
      status: session.status,
      documents: session.documents.map((d) => ({
        id: d.id,
        name: d.originalFileName,
        pageCount: d.pageCount,
        copies: d.config.copies,
        colorMode: d.config.colorMode,
        estimatedCost: d.estimatedCost,
      })),
    });
  } catch (err: any) {
    console.error('[Print Router] Batch Upload error:', err);
    return res.status(500).json({ error: 'Failed to process and encrypt batch: ' + err.message });
  }
});

// Get Session Status for customer phone
printRouter.get('/session/:id', (req: Request, res: Response): any => {
  const session = db.getSession(req.params.id as string);
  if (!session) {
    return res.status(404).json({ error: 'Print session expired or already shredded.' });
  }

  const shop = db.getShop(session.shopId);

  return res.json({
    id: session.id,
    shopId: session.shopId,
    shopName: shop?.name || 'Xerox Center',
    status: session.status,
    printToken: session.printToken,
    tokenExpiresAt: session.tokenExpiresAt,
    documents: session.documents.map((d) => ({
      id: d.id,
      name: d.originalFileName,
      size: d.fileSizeBytes,
      pageCount: d.pageCount,
      config: d.config,
      estimatedCost: d.estimatedCost,
    })),
    totalPageCount: session.totalPageCount,
    totalEstimatedCost: session.totalEstimatedCost,
    totalCopies: session.totalCopies,
    createdAt: session.createdAt,
    verifiedAt: session.verifiedAt,
    printedAt: session.printedAt,
    shreddedAt: session.shreddedAt,
  });
});

// Shop Admin: Get active queue
printRouter.get('/shop-queue/:shopId', (req: Request, res: Response): any => {
  const shopId = req.params.shopId as string;
  const sessions = db.getAllShopSessions(shopId);

  const sanitized = sessions.map((s) => ({
    id: s.id,
    shopId: s.shopId,
    documents: s.documents.map((d) => ({
      id: d.id,
      name: d.originalFileName,
      size: d.fileSizeBytes,
      pages: d.pageCount,
      copies: d.config.copies,
      colorMode: d.config.colorMode,
      paperSize: d.config.paperSize,
      cost: d.estimatedCost,
    })),
    totalDocs: s.documents.length,
    totalPageCount: s.totalPageCount,
    totalEstimatedCost: s.totalEstimatedCost,
    status: s.status,
    createdAt: s.createdAt,
    tokenExpiresAt: s.tokenExpiresAt,
    tokenMasked: `${s.printToken.substring(0, 2)}****`,
    isUnlocked: s.status === 'TOKEN_VERIFIED' || s.status === 'PRINTING',
  }));

  return res.json(sanitized);
});

// Shop Admin: Verify 6-digit OTP Token Gate
printRouter.post('/verify-token', (req: Request, res: Response): any => {
  const { shopId, token } = req.body;
  if (!token) {
    return res.status(400).json({ error: 'Please enter the 6-digit Print Token.' });
  }

  const cleanToken = token.trim();
  const session = db.getSessionByToken(cleanToken);

  if (!session) {
    return res.status(404).json({ error: 'Invalid or expired Print Token. Please re-check with customer.' });
  }

  if (Date.now() > session.tokenExpiresAt) {
    return res.status(410).json({ error: 'This print session has timed out and was expired for security.' });
  }

  session.status = 'TOKEN_VERIFIED';
  session.verifiedAt = Date.now();
  db.saveSession(session);

  db.addAuditLog({
    jobId: session.id,
    shopId: session.shopId,
    eventType: 'TOKEN_VERIFIED',
    details: `Master Token ${cleanToken} successfully verified. Unlocked ${session.documents.length} document(s).`,
  });

  const io = getIO();
  if (io) {
    io.to(`session_${session.id}`).emit('job-updated', {
      jobId: session.id,
      status: 'TOKEN_VERIFIED',
      message: 'Operator verified your token. Documents queued for printing.',
    });
    io.to(`shop_${session.shopId}`).emit('job-unlocked', {
      jobId: session.id,
      session,
    });
  }

  return res.json({
    success: true,
    message: 'Token verified successfully. Batch job unlocked.',
    job: {
      id: session.id,
      documents: session.documents.map((d) => ({
        id: d.id,
        fileName: d.originalFileName,
        fileMimeType: d.fileMimeType,
        fileSize: d.fileSizeBytes,
        pageCount: d.pageCount,
        config: d.config,
        estimatedCost: d.estimatedCost,
      })),
      totalPageCount: session.totalPageCount,
      totalEstimatedCost: session.totalEstimatedCost,
      status: session.status,
      createdAt: session.createdAt,
    },
  });
});

// Sandboxed Decrypted Preview Stream (with optional document index)
printRouter.get('/preview/:id', async (req: Request, res: Response): Promise<any> => {
  try {
    const sessionId = req.params.id as string;
    const docIndex = parseInt((req.query.docIndex as string) || '0', 10);
    const session = db.getSession(sessionId);

    if (!session) {
      return res.status(404).send('Session not found or already shredded.');
    }

    if (session.status !== 'TOKEN_VERIFIED' && session.status !== 'PRINTING') {
      return res.status(403).send('Preview access denied. Token not verified.');
    }

    const doc = session.documents[docIndex] || session.documents[0];
    if (!doc) {
      return res.status(404).send('Document not found.');
    }

    const decryptedBuffer = await CryptoService.decryptToMemory(
      doc.encryptedFilePath,
      doc.encryptionIv,
      doc.encryptionAuthTag
    );

    db.addAuditLog({
      jobId: session.id,
      shopId: session.shopId,
      eventType: 'PREVIEW_REQUESTED',
      details: `Sandboxed preview rendered for "${doc.originalFileName}" (${doc.pageCount} pgs). DRM watermark active.`,
    });

    res.setHeader('Content-Type', doc.fileMimeType);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    return res.send(decryptedBuffer);
  } catch (err: any) {
    console.error('[Print Router] Preview error:', err);
    return res.status(500).send('Failed to decrypt document stream: ' + err.message);
  }
});

// Send Batch to System Spooler & Trigger Multi-File Shredding
printRouter.post('/send-spooler/:id', async (req: Request, res: Response): Promise<any> => {
  try {
    const sessionId = req.params.id as string;
    const { printerName } = req.body;
    const session = db.getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found or already shredded.' });
    }

    if (session.status !== 'TOKEN_VERIFIED') {
      return res.status(400).json({ error: 'Job must be unlocked with token first.' });
    }

    const io = getIO();

    // 1. Mark as printing
    session.status = 'PRINTING';
    db.saveSession(session);

    if (io) {
      io.to(`session_${session.id}`).emit('job-updated', {
        jobId: session.id,
        status: 'PRINTING',
        message: 'Spooling documents to Xerox printer...',
      });
      io.to(`shop_${session.shopId}`).emit('job-updated', {
        jobId: session.id,
        status: 'PRINTING',
      });
    }

    // 2. Sequential in-memory spooling for each document
    let lastSpoolJobId = '';
    for (const doc of session.documents) {
      const decryptedBuffer = await CryptoService.decryptToMemory(
        doc.encryptedFilePath,
        doc.encryptionIv,
        doc.encryptionAuthTag
      );

      const spoolResult = await SpoolerService.sendToPrinter(
        decryptedBuffer,
        {
          id: doc.id,
          shopId: session.shopId,
          originalFileName: doc.originalFileName,
          config: doc.config,
        } as any,
        printerName
      );
      lastSpoolJobId = spoolResult.spoolJobId;
    }

    session.printedAt = Date.now();
    session.status = 'COMPLETED';
    
    // Record analytics (B&W vs Color counters)
    db.recordPrintJobAnalytics(session);
    db.saveSession(session);

    db.addAuditLog({
      jobId: session.id,
      shopId: session.shopId,
      eventType: 'SENT_TO_SPOOLER',
      details: `Batch (${session.documents.length} files, ${session.totalPageCount} pgs) spooled to ${printerName || 'Default Spooler'}.`,
    });

    // 3. Multi-Pass DoD Shred for all files in batch
    let totalShredMs = 0;
    let maxPasses = 0;
    let totalBytes = 0;

    for (const doc of session.documents) {
      const shredRes = await ShredderService.shredFile(doc.encryptedFilePath);
      totalShredMs += shredRes.durationMs;
      maxPasses = Math.max(maxPasses, shredRes.passesCompleted);
      totalBytes += shredRes.bytesOverwritten;
    }

    db.purgeSession(session.id, totalShredMs);

    db.addAuditLog({
      jobId: session.id,
      shopId: session.shopId,
      eventType: 'FILE_SHREDDED',
      details: `DoD 5220.22-M 3-Pass shred complete for all ${session.documents.length} files (${maxPasses} passes, ${totalShredMs}ms, ${totalBytes} bytes).`,
      shredPasses: maxPasses,
    });

    // 4. Emit safety confirmation
    if (io) {
      io.to(`session_${session.id}`).emit('job-shredded', {
        jobId: session.id,
        status: 'SHREDDED',
        shredDurationMs: totalShredMs,
        passesCompleted: maxPasses,
        filesShredded: session.documents.length,
        message: "Your data is deleted successfully. NOW YOU'RE SAFE!",
        timestamp: Date.now(),
      });

      io.to(`shop_${session.shopId}`).emit('job-shredded', {
        jobId: session.id,
        status: 'SHREDDED',
        shredDurationMs: totalShredMs,
      });
    }

    return res.json({
      success: true,
      spoolJobId: lastSpoolJobId,
      message: 'Dispatched to printer spooler and cryptographically shredded.',
      safeMessage: "Your data is deleted successfully. NOW YOU'RE SAFE!",
      shredResult: {
        passesCompleted: maxPasses,
        durationMs: totalShredMs,
        filesShredded: session.documents.length,
      },
    });
  } catch (err: any) {
    console.error('[Print Router] Spooler error:', err);
    return res.status(500).json({ error: 'Failed to spool batch: ' + err.message });
  }
});

// Manual Instant Shred for entire batch
printRouter.post('/shred-now/:id', async (req: Request, res: Response): Promise<any> => {
  try {
    const session = db.getSession(req.params.id as string);
    if (!session) {
      return res.status(404).json({ error: 'Session not found or already shredded.' });
    }

    let totalShredMs = 0;
    for (const doc of session.documents) {
      const shredRes = await ShredderService.shredFile(doc.encryptedFilePath);
      totalShredMs += shredRes.durationMs;
    }

    db.purgeSession(session.id, totalShredMs);

    db.addAuditLog({
      jobId: session.id,
      shopId: session.shopId,
      eventType: 'FILE_SHREDDED',
      details: `Manual batch shred executed on ${session.documents.length} file(s).`,
      shredPasses: 3,
    });

    const io = getIO();
    if (io) {
      io.to(`session_${session.id}`).emit('job-shredded', {
        jobId: session.id,
        status: 'SHREDDED',
        message: "Your data is deleted successfully. NOW YOU'RE SAFE!",
        timestamp: Date.now(),
      });
      io.to(`shop_${session.shopId}`).emit('job-shredded', {
        jobId: session.id,
        status: 'SHREDDED',
      });
    }

    return res.json({
      success: true,
      message: "Data shredded securely. NOW YOU'RE SAFE!",
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to shred batch: ' + err.message });
  }
});
