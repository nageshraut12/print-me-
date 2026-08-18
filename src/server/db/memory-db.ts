import { BatchPrintSession, EphemeralAuditLog, ShopInfo, SystemHealthStats, ShopAnalytics } from '../../shared/types.js';
import { CONFIG } from '../config.js';
import { v4 as uuidv4 } from 'uuid';

class EphemeralDatabase {
  private shops: Map<string, ShopInfo> = new Map();
  private sessions: Map<string, BatchPrintSession> = new Map();
  private tokenIndex: Map<string, string> = new Map(); // token -> sessionId
  private auditLogs: EphemeralAuditLog[] = [];
  
  // Analytics
  private totalBwPages: number = 0;
  private totalColorPages: number = 0;
  private totalRevenue: number = 0;
  private totalShreddedCount: number = 0;
  private totalPrintedCount: number = 0;
  private shredDurations: number[] = [];
  private startTime: number = Date.now();

  constructor() {
    this.initDefaultShop();
  }

  private initDefaultShop() {
    const defaultShop: ShopInfo = {
      id: CONFIG.DEFAULT_SHOP.id,
      name: CONFIG.DEFAULT_SHOP.name,
      phoneNumber: CONFIG.DEFAULT_SHOP.phoneNumber,
      address: CONFIG.DEFAULT_SHOP.address,
      defaultPrinter: CONFIG.DEFAULT_SHOP.defaultPrinter,
      pricePerBwPage: CONFIG.DEFAULT_SHOP.pricePerBwPage,
      pricePerColorPage: CONFIG.DEFAULT_SHOP.pricePerColorPage,
      operatingHours: '08:00 AM - 10:00 PM (Mon - Sat)',
      upiPaymentId: 'campusprint@upi',
      stats: {
        totalBwPages: 142,
        totalColorPages: 38,
        totalJobsCompleted: 18,
        totalRevenue: 664.0,
        totalFilesShredded: 18,
      },
      activePrinters: [
        {
          id: 'ptr-01',
          name: 'Xerox WorkCentre 7845 (Color/Duplex)',
          status: 'IDLE',
          isDefault: true,
          driverName: 'Xerox GPD PCL6 V5.6',
        },
        {
          id: 'ptr-02',
          name: 'Canon imageRUNNER 2525 (High-Speed B&W)',
          status: 'IDLE',
          isDefault: false,
          driverName: 'Canon UFR II V4',
        },
        {
          id: 'ptr-03',
          name: 'HP LaserJet Enterprise M608',
          status: 'IDLE',
          isDefault: false,
          driverName: 'HP Universal Print Driver PCL6',
        },
      ],
    };
    this.shops.set(defaultShop.id, defaultShop);
    this.totalBwPages = defaultShop.stats.totalBwPages;
    this.totalColorPages = defaultShop.stats.totalColorPages;
    this.totalRevenue = defaultShop.stats.totalRevenue;
    this.totalPrintedCount = defaultShop.stats.totalJobsCompleted;
    this.totalShreddedCount = defaultShop.stats.totalFilesShredded;
  }

  public getShop(shopId: string): ShopInfo | undefined {
    const shop = this.shops.get(shopId) || this.shops.get(CONFIG.DEFAULT_SHOP.id);
    if (shop) {
      shop.stats = {
        totalBwPages: this.totalBwPages,
        totalColorPages: this.totalColorPages,
        totalJobsCompleted: this.totalPrintedCount,
        totalRevenue: this.totalRevenue,
        totalFilesShredded: this.totalShreddedCount,
      };
    }
    return shop;
  }

  public updateShopProfile(shopId: string, updates: Partial<ShopInfo>): ShopInfo | undefined {
    const shop = this.getShop(shopId);
    if (!shop) return undefined;

    const updated: ShopInfo = {
      ...shop,
      ...updates,
      id: shop.id, // Immutable ID
      stats: shop.stats,
    };
    this.shops.set(shop.id, updated);
    return updated;
  }

  public updateShopPrinters(shopId: string, printers: ShopInfo['activePrinters']) {
    const shop = this.getShop(shopId);
    if (shop) {
      shop.activePrinters = printers;
      this.shops.set(shop.id, shop);
    }
  }

  public saveSession(session: BatchPrintSession): BatchPrintSession {
    this.sessions.set(session.id, session);
    this.tokenIndex.set(session.printToken, session.id);
    return session;
  }

  public getSession(id: string): BatchPrintSession | undefined {
    return this.sessions.get(id);
  }

  public getSessionByToken(token: string): BatchPrintSession | undefined {
    const sessionId = this.tokenIndex.get(token);
    if (!sessionId) return undefined;
    return this.sessions.get(sessionId);
  }

  public getAllShopSessions(shopId: string): BatchPrintSession[] {
    return Array.from(this.sessions.values()).filter(
      (s) => s.shopId === shopId && s.status !== 'SHREDDED' && s.status !== 'EXPIRED'
    );
  }

  public updateSessionStatus(id: string, updates: Partial<BatchPrintSession>): BatchPrintSession | undefined {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updated = { ...session, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  public purgeSession(id: string, shredDurationMs: number = 0): boolean {
    const session = this.sessions.get(id);
    if (session) {
      this.tokenIndex.delete(session.printToken);
      this.totalShreddedCount += session.documents.length || 1;
      if (shredDurationMs > 0) {
        this.shredDurations.push(shredDurationMs);
        if (this.shredDurations.length > 50) this.shredDurations.shift();
      }
      
      // Update status to shredded
      session.status = 'SHREDDED';
      session.shreddedAt = Date.now();
      this.sessions.set(id, session);

      // Evict after 3 minutes
      setTimeout(() => {
        this.sessions.delete(id);
      }, 180000);
      return true;
    }
    return false;
  }

  public recordPrintJobAnalytics(session: BatchPrintSession) {
    this.totalPrintedCount++;
    let sessionBw = 0;
    let sessionColor = 0;

    session.documents.forEach((doc) => {
      const pages = (doc.pageCount || 1) * (doc.config.copies || 1);
      if (doc.config.colorMode === 'COLOR') {
        sessionColor += pages;
      } else {
        sessionBw += pages;
      }
    });

    this.totalBwPages += sessionBw;
    this.totalColorPages += sessionColor;
    this.totalRevenue += session.totalEstimatedCost || 0;
  }

  public addAuditLog(log: Omit<EphemeralAuditLog, 'id' | 'timestamp'>): EphemeralAuditLog {
    const fullLog: EphemeralAuditLog = {
      id: uuidv4(),
      timestamp: Date.now(),
      ...log,
    };
    this.auditLogs.unshift(fullLog);
    if (this.auditLogs.length > 100) {
      this.auditLogs.pop();
    }
    return fullLog;
  }

  public getAuditLogs(shopId?: string): EphemeralAuditLog[] {
    if (!shopId) return this.auditLogs;
    return this.auditLogs.filter((l) => l.shopId === shopId);
  }

  public getSystemStats(): SystemHealthStats {
    const activeSessions = Array.from(this.sessions.values()).filter(
      (s) => s.status !== 'SHREDDED' && s.status !== 'EXPIRED'
    );
    let totalBytes = 0;
    activeSessions.forEach((s) => {
      s.documents.forEach((d) => {
        totalBytes += d.fileSizeBytes || 0;
      });
    });

    const avgShred = this.shredDurations.length > 0
      ? this.shredDurations.reduce((a, b) => a + b, 0) / this.shredDurations.length
      : 25;

    return {
      activeSessions: activeSessions.length,
      totalJobsPrinted: this.totalPrintedCount,
      totalFilesShredded: this.totalShreddedCount,
      activeEncryptedBuffersRamKb: Math.round(totalBytes / 1024),
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      avgShredDurationMs: Math.round(avgShred),
      totalBwPages: this.totalBwPages,
      totalColorPages: this.totalColorPages,
      totalRevenue: Math.round(this.totalRevenue * 100) / 100,
    };
  }

  public getExpiredSessions(now: number = Date.now()): BatchPrintSession[] {
    return Array.from(this.sessions.values()).filter(
      (s) => (s.status === 'PENDING_UPLOAD' || s.status === 'WAITING_TOKEN' || s.status === 'TOKEN_VERIFIED') &&
             s.tokenExpiresAt <= now
    );
  }
}

export const db = new EphemeralDatabase();
