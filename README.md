# 🖨️ Print Me – Privacy-First Document Printing Bridge

> **Secure. Simple. Print.**  
> A zero-retention, end-to-end encrypted printing bridge connecting mobile users directly to physical Xerox shop spoolers without exposing files to shop computers or leaving permanent digital footprints.

---

## 🔒 Key Privacy & Security Highlights

- **Zero Permanent Storage:** Documents are encrypted at rest with **AES-256-GCM** and decrypted strictly in volatile RAM.
- **DoD 5220.22-M 3-Pass Overwrite Shredding:** Upon print completion or a 10-minute timeout, the system executes a 3-pass byte overwrite (`0x00` $\rightarrow$ `0xFF` $\rightarrow$ `crypto.randomBytes`) with hardware `fsync` before file unlinking.
- **Single-Use 6-Digit Token Gate:** Prevents shop operators from accessing files without the customer's in-person OTP verification.
- **Sandboxed DRM Protected Preview:** Pure HTML5 Canvas rasterization engine with high-density diagonal security watermarks. Context menus, download buttons, and browser print shortcuts (`Ctrl+P`, `Ctrl+S`, `F12`, `PrintScreen`) are strictly suppressed.
- **Direct System Spooler Bridge:** Passes raw print jobs directly to Windows (`winspool` / PowerShell) or Linux/macOS (`CUPS`) spoolers without interactive "Save As" prompts.

---

## 📱 Separate Dedicated Portals

1. **Customer Mobile Portal (`/` or `/?shop=...`)**:
   - Camera QR Scanner & manual shop code lookup.
   - Verified shop information, equipment models, and live per-page tariffs.
   - Multi-document batch uploading (PDFs, JPGs, PNGs).
   - Batch print configuration (Copies, B&W vs Color, Paper sizes, Duplex).
   - Live laser printing animation visualizer.
   - Local device print & shred history with cryptographic certificates of deletion.
   - Emergency 1-click instant file purge.

2. **Shop Operator Desktop Command Center (`/admin`)**:
   - Phone Number + OTP Authentication.
   - Live incoming batch queue with audio chimes.
   - 6-Digit Master Token unlock gate.
   - Sandboxed DRM Canvas preview.
   - Shop profile and per-page tariff manager (B&W/Color rates, operating hours, UPI settlement ID).
   - Real-time B&W vs. Color print analytics, revenue tracker, and volume ratio breakdown.
   - Downloadable & printable countertop Standee QR Card.
   - Connected OS spooler printer manager.
   - Ephemeral DoD 3-pass cryptographic audit trail.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ / 20+
- npm

### Installation & Run

```bash
# Clone repository
git clone git@github.com:nageshraut12/print-me-.git
cd print-me-

# Install dependencies
npm install

# Start backend server (Port 5000)
npm run dev:server

# Start frontend client (Port 5173)
npm run dev:client
```

### Accessing the Interfaces

- **Customer Mobile Portal:** `http://localhost:5173/`
- **Shop Operator Desktop:** `http://localhost:5173/admin`
- **Backend API & Health:** `http://localhost:5000/api/health`

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti, QRCode React.
- **Backend:** Node.js, Express, Socket.io, Multer, Node-Cron, PDF-Lib.
- **Security:** Node Crypto (AES-256-GCM), DoD 5220.22-M Multi-Pass Shredder, HTML5 Canvas DRM.
- **Real-Time:** WebSockets (Socket.io).
- **Spooler Interface:** Windows PowerShell / CUPS / Virtual Driver Engine.

---

## 📜 License
MIT License. Built for privacy-first secure computing.
