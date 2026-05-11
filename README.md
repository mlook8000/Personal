# Pacific Impact Zone Portfolio

A dependency-free portfolio and digital diary for technical skills, Mission
Bridge ideas, and AI workflow concepts. Open `index.html` in a browser to view
the site.

## Structure

- `index.html` contains the three portfolio sections and diary UI.
- `src/styles.css` contains the responsive design system.
- `src/main.js` contains navigation, theme, canvas visuals, local diary storage,
  note deletion, and JSON export.
- `public/` contains browser assets.
- `package.json` and `vercel.json` provide deployment scripts/config.

## Deploy

Run `npm run build` to copy the site into `dist/`. Deploy `dist/` as the static
output directory.

## Customize

Update the section cards, Mission Bridge summaries, implementation ideas, and
diary categories in `index.html` and `src/main.js`.
