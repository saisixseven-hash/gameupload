# KOMA — Minimalist HTML5 Game Arcade

A clean, minimalist browser arcade where every game is stored as a standalone `.html` file inside `public/games/`.

## Adding Games Locally for GitHub

1. Start the local dev server:
   ```bash
   npm install
   npm run dev
   ```
2. Drag and drop any `.html` game file onto the page and click **Save to Repo**.
   - The `.html` file is written directly into `public/games/<name>.html`.
   - `public/games/manifest.json` is updated automatically.
3. Commit and push to GitHub:
   ```bash
   git add public/games
   git commit -m "Add new HTML game"
   git push
   ```

## Deploying to GitHub Pages

This project includes `.github/workflows/deploy.yml` and uses relative asset paths (`base: './'`).
When hosted statically on GitHub Pages, all games in `public/games/manifest.json` load automatically, and visitors can also upload `.html` files into their browser's local library or export an updated `manifest.json`.
