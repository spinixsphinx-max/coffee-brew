# Coffee Brew Website

Official website for **Coffee Brew** located at Shop 4, 21 The Avenue East, Isipingo Beach, KwaZulu-Natal, South Africa.

## Quick Start (Local Preview)

1. Double click `start-website.bat` or run in PowerShell:
   ```powershell
   powershell -ExecutionPolicy Bypass -File server.ps1
   ```
2. Open your browser at:
   ```
   http://localhost:8080/
   ```

## Project Structure

```
coffee-brew/
├── index.html                 # Main HTML5 entry with Tailwind CSS & SEO schema
├── favicon.svg                # Brand icon with coffee cup & steam emblem
├── start-website.bat          # 1-click Windows launcher
├── server.ps1                 # Zero-dependency local HTTP development server
├── package.json               # Modern tooling & build scripts
├── vite.config.js             # Vite configuration for production builds
├── PROPOSAL.md                # Comprehensive business & design documentation
├── images/                    # High-res cafe photography & original menu artworks
│   ├── original-menu-drinks.webp
│   ├── original-menu-food.webp
│   └── ... (cappuccino, burgers, waffles, shakes, etc.)
└── src/
    ├── config/
    │   └── siteConfig.js      # Central business & menu configuration (Single Source of Truth)
    ├── js/
    │   ├── app.js             # Main application orchestrator & cart drawer
    │   ├── cart.js            # Cart state management & WhatsApp message generator
    │   ├── menu.js            # Dynamic menu rendering, size selection & live search
    │   ├── gallery.js         # Gallery grid & full-screen lightbox
    │   └── nav.js             # Responsive navigation & real-time SAST hours status
    └── styles/
        └── main.css           # Design tokens, typography & custom animations
```

## Production Build & Deployment

To build for production using Vite:
```bash
npm install
npm run build
```
Deploy the `dist/` folder or the root directory directly to Vercel, Netlify, or Cloudflare Pages.
