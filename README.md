# Pocket Pitch

A small, original arcade-football game built with HTML, CSS and Canvas JavaScript.

## Play locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser. Keep `style.css` and `script.js` in the same folder as `index.html`.
3. Choose **Play vs CPU** or **2 Players**.

No build tools, dependencies, external images, fonts, music or network requests are required.

## Controls
- Player 1: `W A S D` to move, `SPACE` to kick, `SHIFT` to sprint.
- Player 2: Arrow keys to move, `ENTER` to kick (2-player mode).
- On supported mobile screens, use the on-screen direction pad and kick button.

## Publish with GitHub Pages
1. Create a GitHub repository and upload `index.html`, `style.css`, `script.js`, `README.md` and `LICENSE`.
2. Open **Settings → Pages**.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.

## Originality
This project was made from scratch using canvas-drawn shapes and original code. It does not include or reference the images, audio, fonts, names, team data or other files from the supplied asset archive. The football genre and general idea of an arcade match are used as inspiration; the implementation and presentation here are independently created.

## License
MIT. See `LICENSE`.

## Version 2 improvements
- More reliable substep ball/player collision handling.
- One central keyboard-controlled player per team; teammates are CPU-controlled.
- Kick cooldowns, pause/resume, restart, and main-menu recovery.
- Automatic recovery if the ball becomes motionless in a corner.
