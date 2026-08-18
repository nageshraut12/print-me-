import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import { CONFIG } from './config.js';
import { initSocketIO } from './sockets/handler.js';
import { authRouter } from './routes/auth.routes.js';
import { shopRouter } from './routes/shop.routes.js';
import { printRouter } from './routes/print.routes.js';
import { auditRouter } from './routes/audit.routes.js';
import { CleanerService } from './services/cleaner.service.js';

const app = express();
const server = http.createServer(app);

// Enable Cross-Origin Resource Sharing & JSON Parsing
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount API Routes
app.use('/api/auth', authRouter);
app.use('/api/shops', shopRouter);
app.use('/api/print', printRouter);
app.use('/api/audit', auditRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'Print Me Secure Bridge',
    encryption: 'AES-256-GCM',
    shredder: 'DoD 5220.22-M 3-Pass Sync',
    timestamp: new Date().toISOString(),
  });
});

// Serve frontend build if present
const clientDist = path.resolve(process.cwd(), 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
    return next();
  }
  const indexHtml = path.join(clientDist, 'index.html');
  res.sendFile(indexHtml, (err) => {
    if (err) {
      res.status(200).send('Print Me Backend Active. Launch frontend with npm run dev:client');
    }
  });
});

// Initialize WebSockets
initSocketIO(server);

// Start 10-Minute Auto-Purge Background Cleaner
CleanerService.start();

// Launch Server
server.listen(CONFIG.PORT, () => {
  console.log(`
============================================================
  🔒 PRINT ME - PRIVACY-FIRST DOCUMENT PRINTING BRIDGE
============================================================
  🚀 Backend Server running on http://localhost:${CONFIG.PORT}
  📱 Customer Mobile App: ${CONFIG.APP_URL}/print/${CONFIG.DEFAULT_SHOP.id}
  🖥️  Shop Admin Dashboard: ${CONFIG.APP_URL}/admin
  🛡️  Storage: AES-256-GCM In-Memory / Ephemeral Vault
  🗑️  Wipe Policy: DoD 5220.22-M Multi-Pass Shredding
============================================================
  `);
});
