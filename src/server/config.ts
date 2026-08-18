import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const TEMP_STORAGE_DIR = path.resolve(process.cwd(), '.temp_encrypted_vault');
if (!fs.existsSync(TEMP_STORAGE_DIR)) {
  fs.mkdirSync(TEMP_STORAGE_DIR, { recursive: true, mode: 0o700 });
}

export const CONFIG = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_URL: process.env.APP_URL || 'http://localhost:5173',
  AES_SECRET_KEY: process.env.AES_SECRET_KEY || '9f8e7d6c5b4a39281706f5e4d3c2b1a09f8e7d6c5b4a39281706f5e4d3c2b1a0',
  SESSION_EXPIRY_MINUTES: parseInt(process.env.SESSION_EXPIRY_MINUTES || '10', 10),
  TOKEN_EXPIRY_MINUTES: parseInt(process.env.TOKEN_EXPIRY_MINUTES || '5', 10),
  MOCK_SPOOLER: process.env.MOCK_SPOOLER !== 'false',
  TEMP_STORAGE_DIR,
  DEFAULT_SHOP: {
    id: process.env.DEFAULT_SHOP_ID || 'shop_xerox_1042',
    name: process.env.DEFAULT_SHOP_NAME || 'Campus Express Xerox & Cyber-Print',
    phoneNumber: process.env.ADMIN_PHONE || '+18005550199',
    address: 'Building 4B, Innovation Plaza, Tech District',
    defaultPrinter: 'Xerox WorkCentre 7845 High-Yield',
    pricePerBwPage: 2.0,
    pricePerColorPage: 10.0,
  },
  ADMIN_OTP: process.env.ADMIN_OTP || '739421',
};
