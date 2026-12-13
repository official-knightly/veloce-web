# Veloce download website

A lightweight, static installer website for Veloce. This repository contains only the download portal; it does not contain or modify the Veloce desktop application.

## Features

- Responsive Veloce-branded download page.
- Live release and asset discovery from the public GitHub Releases API.
- Platform matching for Windows, macOS, Linux, and Android APKs.
- Draft and prerelease builds are excluded from public download buttons.
- Downloads link directly to published release assets; files are not rehosted or repackaged.
- Accessible navigation, keyboard focus states, reduced-motion support, and responsive layouts.
- No AI integrations, backend, account system, or tracking.

## Local preview

Open `index.html` in a browser, or serve the folder with any static web server.

## Deployment

Deploy the repository root as a static site on Vercel, Netlify, GitHub Pages, or any static host. No build command or install step is required.

## Release source

The page reads published releases from the Veloce release repository through the public GitHub API. New supported installers appear automatically after a release is published. Draft releases are intentionally excluded.

## Files

- `index.html` — page structure and content
- `styles.css` — design tokens, responsive layout, and component states
- `app.js` — release lookup, platform detection, and asset selection
- `favicon.svg` — Veloce site icon
