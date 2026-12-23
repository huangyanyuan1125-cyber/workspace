# Foodiez — landing page

A responsive, single-page marketing site for **Foodiez**, a local food delivery app. Built with semantic HTML, modern CSS, and dependency-free JavaScript.

## Preview

Open `index.html` directly in a browser. There is no build step or package install required.

For a local server (optional):

```bash
# any static file server works, for example:
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## What's included

- A custom editorial design system with local food photography
- A detailed CSS/HTML app preview inside a phone mockup
- Responsive layouts for desktop, tablet, and mobile
- Mobile navigation with keyboard and outside-click dismissal
- Restaurant filters with a live result count
- Persisted favorite restaurants via `localStorage`
- Interactive “Mood Match” recommendations and add-to-order feedback
- Testimonial carousel with autoplay, pause/play, and manual controls
- Newsletter form validation with inline success/error states
- Scroll-reveal animations, hover states, and reduced-motion support
- Accessible focus states, semantic landmarks, skip link, and ARIA labels

## Project structure

```
landing_page_food/
├── index.html          # Page content and SVG icon sprite
├── styles.css          # Design tokens, layout, components, responsive styles
├── script.js           # Navigation, filters, favorites, Mood Match, reviews, forms
├── assets/             # Local food and portrait imagery
└── README.md
```

## Customization

Design tokens live at the top of `styles.css` under `:root`:

- `--cream`, `--ink`, `--orange` and the supporting palette
- `--font-display`, `--font-body`, `--font-serif`
- spacing, line, shadow, and easing values

Most copy and section content is directly editable in `index.html`. Mood Match recommendation data is in `script.js` under the `moods` object. Restaurant filtering uses the `data-categories` attributes on each `.restaurant-card`.

The page uses Google Fonts (Bricolage Grotesque, DM Sans, and Instrument Serif). For a fully self-contained production deployment, download and self-host the font files.

## Notes

This is a front-end demo. The newsletter form, add-to-order action, and restaurant favorites do not connect to a backend. App Store, Google Play, and social links are placeholders for real destination URLs. Food photography is sourced from Unsplash.
