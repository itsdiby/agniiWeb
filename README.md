# Agniii Web — Documentation & Showcase Website

Completely standalone, zero-dependency, crimson-themed documentation website for **Agniii**.

No backend, no build step, and **zero connection** to the bot folder — you can copy `agniii web/` anywhere and host it instantly!

## Folder Structure

```
agniii web/
├── index.html          # Main landing page & documentation portal
├── css/
│   └── styles.css      # Obsidian & crimson glassmorphism design system
├── js/
│   ├── data.js         # Complete command catalog, guides & FAQ
│   └── app.js          # Search (Ctrl+K), filters, previews, modals, copy buttons & embers
├── assets/
│   └── favicon.svg     # Crimson flame brand logo & favicon
└── README.md
```

## Quick Local Preview

Open `index.html` directly in a browser, or run any static server:

```bash
# Python
cd "agniii web"
python -m http.server 8080

# Node (npx serve)
npx serve "agniii web"
```

Then visit `http://localhost:8080`.

## Free Hosting Options

- **Vercel:** Drag & drop `agniii web/` or push it to GitHub and select `agniii web` as the root directory.
- **Netlify:** Drag & drop the `agniii web/` folder straight onto Netlify Drop.
- **Cloudflare Pages / GitHub Pages:** Point directly to the `agniii web/` folder (no build command needed).

## Security Note

This website contains **only public documentation** (zero bot tokens, database URIs, or private credentials).
