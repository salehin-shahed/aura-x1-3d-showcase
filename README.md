# Aura X1 — Interactive 3D Product Showcase

An interactive landing page for a fictional premium wireless headphone,
the **Aura X1**. Built with pure HTML, CSS and JavaScript — no frameworks,
no build step. Open `index.html` and it just works.

![Aura X1 hero](https://img.shields.io/badge/Three.js-3D%20hero-7c3aed)
![GSAP](https://img.shields.io/badge/GSAP-scroll%20animations-22d3ee)
![No build step](https://img.shields.io/badge/build-none%20needed-34d399)

## What it does

- **Interactive 3D hero (Three.js)** — a headphone model built from
  Three.js primitives (torus headband, cylinder ear cups, accent rings)
  that floats gently, slowly rotates, and follows your mouse. Four finish
  swatches (Onyx Black, Arctic White, Midnight Blue, Crimson Red) recolour
  the model, its accent glow and the scene lighting live.
- **Scroll animations (GSAP + ScrollTrigger)** — hero intro timeline,
  scroll-triggered section reveals, and animated stat counters
  (40h battery, −42dB ANC, 40mm drivers, 245g).
- **Live pricing calculator** — pick one of three tiers (Essential $199,
  Pro $299, Studio $399), change the quantity (1–10), add accessories,
  and the order summary updates instantly, including free shipping over
  $150 and an estimated delivery date.
- **Feature comparison table** — all three models side by side.
- **FAQ accordion** — smooth open/close, one answer open at a time.
- **Quote form** — client-side validation (name, email format, message
  length) with inline errors, focus on the first problem field, and a
  success state with a generated reference code.
- **Extras** — sticky blurred nav with mobile menu, scrolling benefits
  marquee, testimonials, full spec sheet, and `prefers-reduced-motion`
  support.

## Tech used

| Piece | Choice |
|---|---|
| 3D | [Three.js r158](https://threejs.org/) (CDN, UMD build) |
| Animation | [GSAP 3.12 + ScrollTrigger](https://gsap.com/) (CDN) |
| Fonts | Space Grotesk + Inter (Google Fonts) |
| Language | Plain HTML5, CSS3, ES6 JavaScript |
| Build step | None |

## How to run

No install, no server required:

```bash
# Option 1 — just open it
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows

# Option 2 — serve it locally (any static server works)
python3 -m http.server 8000
# then visit http://localhost:8000
```

> The page loads Three.js and GSAP from cdnjs, so it needs an internet
> connection the first time. Everything else is local. If WebGL is
> unavailable, the 3D hero hides itself and shows a graceful fallback —
> the rest of the page keeps working.

## Project structure

```
.
├── index.html          # Page structure + all copy
├── css/
│   └── style.css       # Dark premium theme, responsive (960px / 640px)
├── js/
│   └── main.js         # Three.js scene, GSAP, calculator, FAQ, form
└── README.md
```

## Customising

- **Product** — change the copy in `index.html`; the 3D model colours
  live in the `.swatch` buttons (`data-hex` / `data-accent`).
- **Prices** — tier prices are `data-price` on `.tier-card`, add-on
  prices are `value` on `.addon` checkboxes; the calculator reads them,
  so the summary updates automatically.
- **Accent theme** — the palette lives in `:root` at the top of
  `css/style.css` (`--accent`, `--accent-2`, `--bg`, …).

## Notes

Aura X1 is a **fictional demo product** — the footer says so. No real
store, no tracking, no backend; the quote form validates and confirms
entirely in the browser.

---

*GitHub Daily Project #1 — 2026-12-12. One interesting, trending, hard
and attractive project every day. Built by Salehin Shahed.*
