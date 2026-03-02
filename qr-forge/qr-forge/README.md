# QR Forge — Shaped QR Code Generator

Generate QR codes shaped like your name, logo, or any design. Fully scannable, infinitely customizable.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Open in browser
http://localhost:3000
```

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + inline styles |
| QR Engine | `qrcode` npm package |
| Shape Masking | HTML5 Canvas 2D API |
| Icons | lucide-react |
| Deployment | Vercel (recommended) |

## 🗂 Project Structure

```
qr-forge/
├── app/
│   ├── layout.tsx       # Root layout + metadata
│   ├── page.tsx         # Homepage
│   └── globals.css      # Global styles + animations
├── components/
│   ├── QRGenerator.tsx  # Main UI component
│   ├── QRPreview.tsx    # Canvas preview + download
│   └── ImageUploader.tsx # Logo/image upload with controls
├── lib/
│   ├── shapeMask.ts     # Core masking engine
│   └── qrGenerator.ts  # QR rendering utility
└── public/
```

## ✨ Features

- **3 Shape Modes**: Text/Name, Preset shapes, Logo/Image upload
- **Image Shape Mask**: Upload any logo, uses brightness thresholding to create mask
- **Error Correction Level H**: 30% redundancy for maximum mask tolerance
- **Protected Finder Patterns**: Corner squares always preserved for reliable scanning
- **Color Customization**: QR color + background + 8 preset palettes
- **One-click Download**: High-res 600×600px PNG

## 🚢 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 🗺 Roadmap

- [x] Step 1: Image/Logo shape mask ✅
- [ ] Step 2: QR Scan Validator
- [ ] Step 3: Shareable links + DB
- [ ] Step 4: Landing page + full deploy

## 📄 License

MIT
