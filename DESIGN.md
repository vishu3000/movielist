# Design

The design system lives in `src/styles/globals.css` (the "Veflix design tokens" block). Use it for every screen, including admin pages.

- **Theme:** one dark theme for the whole app.
- **Colour:** background `#0b0b0d`, surface `#17171a`, raised surface `#202024`, text `#f4f4f5`, muted text `#a1a1aa`, accent (Veflix red) `#e50914`, accent hover `#f6121d`. Neutrals come from Tailwind's zinc scale.
- **Accent use:** red only for primary actions, ratings, active markers, and at most one highlighted chart series. Nothing else is coloured.
- **Type:** TikTok Sans (`--font-sans`).
- **Shape:** buttons and inputs `rounded-lg`, cards and images `rounded-xl`, badges `rounded`, icon buttons circular.
- **Layout:** wrap page content in `.shell` (max 1400px, shared gutters).
- **Shared pieces:** `Header`, `PageIntro`, `StateMessage` and the `btnPrimary` / `btnLight` / `btnGhost` button styles in `src/components/ui/`.
