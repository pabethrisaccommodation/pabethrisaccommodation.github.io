# Pabethris Group

Static website for **Pabethris Group** — helping international students find safe, student-friendly accommodation across Europe before they land.

Live site: https://pabethrisaccommodation.github.io/

## Structure

- `index.html` — Page structure, semantic sections, SEO/Open Graph metadata, inline quick request form, and chat guide dialog
- `styles.css` — Responsive design system (deep navy, brushed gold, teal, warm ivory) with light/dark theme support, scroll progress bar, mobile bottom-sheet chat, and reduced-motion accessibility
- `app.js` — Theme switcher, mobile navigation, scroll progress & reveal, stateful country/housing selection sync, inline quick request form, copy-email/Gmail helpers, and interactive guided chat with smart city & move-in chips, validation, and local draft saving
- `assets/` — Extracted brand assets (`crest.png`, `logo.png`, `founder.jpg`)

## Local Preview

Open `index.html` directly in a browser, or run any static server from this folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
