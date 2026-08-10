# najam-gul — portfolio

My personal site: [najamgul.github.io/myPortfolio](https://najamgul.github.io/myPortfolio/)

Hand-built with **vanilla HTML, CSS and JavaScript**. No frameworks, no build step, no trackers, no CDN dependencies — the whole thing is a few static files that load fast and work everywhere.

## Features

- **Interactive terminal** in the hero — a real command loop with history (`↑`/`↓`), tab-completion and a handful of easter eggs. Try `help`, `neofetch`, `ls -a`, or `sudo hire-me`.
- **Command palette** — press `Ctrl`/`⌘` + `K` to fuzzy-search navigation, links and actions, like an editor.
- **Custom canvas background** — a hand-rolled particle network (~3 KB) instead of a 600 KB three.js import. Density scales with viewport, pauses when the tab is hidden.
- **Accessible by design** — semantic landmarks, skip link, focus-visible styles, keyboard-navigable everything, and full `prefers-reduced-motion` support (animations collapse to static rendering).
- **SEO done properly** — Open Graph/Twitter meta, canonical URL, JSON-LD `Person` schema, inline SVG favicon.

## Structure

```
├── index.html              # single page, semantic sections
└── assets/
    ├── css/styles.css      # design tokens + components, one file
    ├── js/
    │   ├── background.js   # canvas particle network
    │   ├── main.js         # nav, scroll-spy, reveal, typed role, toasts
    │   ├── terminal.js     # interactive shell
    │   └── palette.js      # ⌘K command palette
    └── img/
```

## Run locally

Any static server works:

```sh
npx serve .
# or
python -m http.server 8000
```

## Deploy

Pushed to `main`, served by GitHub Pages. That's the whole pipeline.

---

© Najam Gul · [najamgul02@gmail.com](mailto:najamgul02@gmail.com) · [LinkedIn](https://www.linkedin.com/in/najam-gul-)
