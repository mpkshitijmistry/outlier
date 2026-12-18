# OUTLIER

OUTLIER is Kshitij Mistry's independent analytics and business intelligence studio. This standalone site presents the studio's capabilities, three investigations in progress and an interactive conversion-rate revenue simulator.

## Technology

React 19 and Vite 8 power the site. Custom SVG and CSS handle the charts, with GSAP for motion and Lucide for icons. Fonts are served locally. ESLint checks the source.

## Local development

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm run lint` to check the source, `npm run build` to generate `dist/`, and `npm run preview` to inspect that build locally.

## Development status

- The public-facing interface is implemented through Phase 07, including the professional links.
- **Analytics dashboards and completed investigations are pending.** The current charts use illustrative data. The simulator models revenue scenarios.
- **Live contact email delivery is pending.** Visitors can copy their draft or use the separate Email link. The form expects a future JSON endpoint configured through `VITE_CONTACT_ENDPOINT` that returns a successful HTTP response with `{"accepted": true}`. Keep delivery credentials on the server.
