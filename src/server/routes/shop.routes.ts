import { Router, Request, Response } from 'express';
import QRCode from 'qrcode';
import { db } from '../db/memory-db.js';
import { SpoolerService } from '../services/spooler.service.js';
import { CONFIG } from '../config.js';
import { getIO } from '../sockets/handler.js';

export const shopRouter = Router();

// Get Shop Details with Live Analytics
shopRouter.get('/:shopId', (req: Request, res: Response): any => {
  const shopId = req.params.shopId as string;
  const shop = db.getShop(shopId);

  if (!shop) {
    return res.status(404).json({ error: 'Shop center not found' });
  }

  return res.json(shop);
});

// Update Shop Profile & Pricing
shopRouter.put('/:shopId/profile', (req: Request, res: Response): any => {
  const shopId = req.params.shopId as string;
  const { name, phoneNumber, address, pricePerBwPage, pricePerColorPage, defaultPrinter, operatingHours, upiPaymentId } = req.body;

  const updated = db.updateShopProfile(shopId, {
    name,
    phoneNumber,
    address,
    pricePerBwPage: parseFloat(pricePerBwPage) || 2.0,
    pricePerColorPage: parseFloat(pricePerColorPage) || 10.0,
    defaultPrinter,
    operatingHours,
    upiPaymentId,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Shop not found' });
  }

  db.addAuditLog({
    jobId: 'PROFILE-UPDATE',
    shopId,
    eventType: 'PROFILE_UPDATED',
    details: `Shop profile updated: "${updated.name}" (B&W: $${updated.pricePerBwPage}, Color: $${updated.pricePerColorPage})`,
  });

  // Notify connected clients
  const io = getIO();
  if (io) {
    io.to(`shop_${shopId}`).emit('shop-profile-updated', updated);
  }

  return res.json({
    success: true,
    message: 'Shop profile and rates updated successfully.',
    shop: updated,
  });
});

// Generate dynamic QR Code for print shop
shopRouter.get('/:shopId/qr', async (req: Request, res: Response): Promise<any> => {
  const shopId = req.params.shopId as string;
  const shop = db.getShop(shopId);

  if (!shop) {
    return res.status(404).json({ error: 'Shop not found' });
  }

  const printUrl = `${CONFIG.APP_URL}/print/${shop.id}`;

  try {
    const qrDataUrl = await QRCode.toDataURL(printUrl, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 500,
      color: {
        dark: '#064e3b',
        light: '#ffffff',
      },
    });

    return res.json({
      shopId: shop.id,
      shopName: shop.name,
      printUrl,
      qrDataUrl,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to generate QR code: ' + err.message });
  }
});

// List connected OS spooler printers
shopRouter.get('/:shopId/printers', async (req: Request, res: Response): Promise<any> => {
  try {
    const printers = await SpoolerService.getSystemPrinters();
    return res.json(printers);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to list printers: ' + err.message });
  }
});

// Get Shop Analytics (B&W / Color page counters)
shopRouter.get('/:shopId/analytics', (req: Request, res: Response): any => {
  const shopId = req.params.shopId as string;
  const shop = db.getShop(shopId);

  if (!shop) {
    return res.status(404).json({ error: 'Shop not found' });
  }

  return res.json(shop.stats);
});
