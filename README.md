# Forge Fit — personal iPhone workout tracker

A mobile-friendly five-day hypertrophy workout Progressive Web App (PWA), built with plain HTML, CSS and JavaScript.

## Features
- Workouts Tuesday–Saturday, rest Monday and Sunday
- Ab finishers Tuesday, Thursday, Saturday
- One-tap exercise completion with optional expandable weight, rep, set tracking and exercise guides
- A sticky daily progress bar, including ab exercises, with animated completion
- Rest timer, previous weight hints, workout history, beginner two-set mode and JSON export/import
- Saves on-device in browser localStorage; no account or backend required

## Deploy automatically with Cloudflare Pages
1. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git**.
2. Select this repository and branch `main`.
3. Set build command to blank, framework to **None**, and build output directory to `.`.
4. Deploy. Subsequent commits to `main` will automatically deploy.

For iPhone installation, open the HTTPS site in Safari, tap Share → Add to Home Screen → Add.

**Important:** Data is stored per browser and origin (domain). Moving to a new Pages URL will not transfer workout history automatically. Export your backup on the old URL and import it on the new URL. Export regularly.

Tutorial buttons open YouTube search results and need internet. Stop any movement that causes pain.

## Local development
Run `python3 -m http.server 8000` in the repository root, then visit http://localhost:8000.

## Notes
This GitHub baseline uses the v1.1 exercise schedule, one-tap completion and daily progress features. Its styling and icon setup are configured directly in the repository for ongoing Git-based updates.
