# Veloce download website

A lightweight static download website for the Veloce Minecraft launcher. This repository contains only the website; it does not contain or modify the launcher application.

## Features

- Veloce-branded, responsive gaming website with a Lunar Client-inspired visual direction.
- Uses the supplied \`preview.png\` image as a clickable preview card.
- Shows only the latest published stable Veloce release.
- Displays real installer downloads for Windows, macOS, and Linux when those files exist.
- Filters out updater metadata, blockmaps, raw ASAR bundles, checksums, and other non-installer release files.
- Links directly to official GitHub release assets.
- No old-release library, unrelated product downloads, AI integrations, account system, or tracking.

## Preview and local testing

Keep \`preview.png\` and \`logo.png\` in the repository root. Open \`index.html\` in a browser or serve this folder with a static web server.

## Release source

The website reads only the latest published release from:

\`https://api.github.com/repos/official-knightly/Veloce-MC/releases/latest\`

It does not list older releases. Installer links are generated from the assets published in that latest release.

## Deployment

Deploy the repository root as a static website on Vercel, Netlify, GitHub Pages, or another static host. No build command or dependency installation is required.

## Files

- \`index.html\` — site structure and copy
- \`styles.css\` — responsive visual design
- \`app.js\` — latest-release lookup and installer filtering
- \`preview.png\` — website preview image
- \`logo.png\` — Veloce logo
- \`favicon.svg\` — browser icon
