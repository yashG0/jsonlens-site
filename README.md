# JsonLens Website

Official static website for **JsonLens** (`me.yashgaurkar.JsonLens`), a JSON viewer and formatter for Linux built with Rust, GTK4, Libadwaita, and GtkSourceView 5.

- **Target domain:** `https://jsonlens.yashgaurkar.me`
- **App repository:** `https://github.com/yashG0/jsonlens`
- **Stack:** Hand-written semantic HTML, CSS custom properties, self-hosted IBM Plex Sans & IBM Plex Mono WOFF2 fonts (SIL OFL 1.1), and tiny progressive-enhancement vanilla JS. Zero frameworks, build steps, analytics, cookies, or third-party requests.

## Structure

```text
jsonlens-site/
├── index.html              # Single-page site (works without JavaScript)
├── 404.html                # Custom not-found page
├── robots.txt              # Crawler rules + sitemap pointer
├── sitemap.xml             # Sitemap for jsonlens.yashgaurkar.me
├── site.webmanifest        # Web app manifest
├── favicon.svg             # Vector favicon (copied from app icon)
├── favicon-32.png          # 32x32 PNG favicon
├── apple-touch-icon.png    # 180x180 touch icon
└── assets/
    ├── css/styles.css      # Light/Dark palette, typography & responsive layout
    ├── fonts/              # Self-hosted IBM Plex Sans/Mono WOFF2 + OFL licenses
    ├── js/main.js          # Progressive system/light/dark switch & copy buttons
    ├── icons/              # Brace-beam SVG + 192px / 512px manifest icons
    └── img/                # Isolated Broadway captures (desktop + mobile AVIF/PNG) & og-image.png
```

## Local Preview

```bash
python3 -m http.server 8000
```

Open `http://127.0.0.1:8000/` in your browser.

## Deployment

Upload the repository root directory directly to any static host (GitHub Pages, Cloudflare Pages, Netlify, or Nginx/Caddy) with:

- Custom domain configured for `jsonlens.yashgaurkar.me` (update canonical, OG/Twitter, JSON-LD, `robots.txt`, and `sitemap.xml` if changed).
- Custom `404.html` enabled.
- `image/avif` MIME type served for `.avif` assets.

## Refreshing Captures

Screenshots in `assets/img/` are real captures of JsonLens `v1.3.0` taken inside an isolated `gtk4-broadwayd` session against `orders.json` and `orders_invalid.json`, never a user desktop. Convert updated PNG crops to AVIF with:

```bash
avifenc --min 18 --max 28 -s 6 input.png output.avif
```
