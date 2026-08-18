export type JobStatus = 
  | 'PENDING_UPLOAD'
  | 'WAITING_TOKEN'
  | 'TOKEN_VERIFIED'
  | 'PRINTING'
  | 'COMPLETED'
  | 'SHREDDED'
  | 'EXPIRED';

export type ColorMode = 'BW' | 'COLOR';
export type PaperSize = 'A4' | 'A3' | 'LETTER' | 'LEGAL';
export type Orientation = 'PORTRAIT' | 'LANDSCAPE';
export type DuplexMode = 'SINGLE' | 'DOUBLE_LONG' | 'DOUBLE_SHORT';

export interface PrintConfig {
  copies: number;
  colorMode: ColorMode;
  paperSize: PaperSize;
  pageRange: string; // 'all' or '1-5, 8'
  orientation: Orientation;
  duplex: DuplexMode;
}

export interface DocumentItem {
  id: string;
  originalFileName: string;
  fileMimeType: string;
  fileSizeBytes: number;
  pageCount: number;
  encryptedFilePath: string;
  encryptionIv: string;
  encryptionAuthTag: string;
  config: PrintConfig;
  estimatedCost: number;
  status: JobStatus;
}

export interface ShopInfo {
  id: string;
  name: string;
  phoneNumber: string;
  address: string;
  defaultPrinter: string;
  pricePerBwPage: number;
  pricePerColorPage: number;
  operatingHours: string;
  upiPaymentId?: string;
  activePrinters: PrinterDevice[];
  stats: ShopAnalytics;
}

export interface ShopAnalytics {
  totalBwPages: number;
  totalColorPages: number;
  totalJobsCompleted: number;
  totalRevenue: number;
  totalFilesShredded: number;
}

export interface PrinterDevice {
  id: string;
  name: string;
  status: 'IDLE' | 'PRINTING' | 'OFFLINE';
  isDefault: boolean;
  driverName?: string;
}

export interface BatchPrintSession {
  id: string;               // Master Session ID
  shopId: string;
  printToken: string;       // 6-digit OTP ("739421")
  tokenExpiresAt: number;   // Timestamp ms
  createdAt: number;        // Timestamp ms
  status: JobStatus;
  documents: DocumentItem[];
  totalEstimatedCost: number;
  totalPageCount: number;
  totalCopies: number;
  
  // Security & Audit Timestamps
  verifiedAt?: number;
  printedAt?: number;
  shreddedAt?: number;
  shredMethod?: string;
  shredPassesCompleted?: number;
}

// Backward compatibility alias for single-file references
export type PrintJobSession = BatchPrintSession;

export interface EphemeralAuditLog {
  id: string;
  jobId: string;
  shopId: string;
  eventType: 'JOB_CREATED' | 'TOKEN_VERIFIED' | 'PREVIEW_REQUESTED' | 'SENT_TO_SPOOLER' | 'PRINT_COMPLETED' | 'FILE_SHREDDED' | 'SESSION_EXPIRED' | 'PROFILE_UPDATED';
  details: string;
  timestamp: number;
  shredPasses?: number;
  ipAddress?: string;
}

export interface SystemHealthStats {
  activeSessions: number;
  totalJobsPrinted: number;
  totalFilesShredded: number;
  activeEncryptedBuffersRamKb: number;
  uptimeSeconds: number;
  avgShredDurationMs: number;
  totalBwPages: number;
  totalColorPages: number;
  totalRevenue: number;
}

export interface ClientHistoryItem {
  id: string;
  shopId: string;
  shopName: string;
  date: number;
  documents: {
    name: string;
    pageCount: number;
    copies: number;
    colorMode: ColorMode;
  }[];
  totalCost: number;
  token: string;
  status: 'SHREDDED' | 'EXPIRED';
  wipeCertificateHash: string;
  wipeDurationMs: number;
}
