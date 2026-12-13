# Veloce download website

A lightweight, static installer website for Veloce. This repository contains only the download portal; it does not contain or modify the Veloce desktop or mobile application.

## Website

The site uses an original Veloce identity with a dark, Minecraft-inspired gaming aesthetic: a cinematic hero, feature panels, platform download cards, installation steps, FAQs, and responsive navigation.

The visual direction takes broad inspiration from premium Minecraft client websites such as Lunar Client. It does not use Lunar Client logos, proprietary artwork, or brand assets.

## Features

- Responsive Veloce-branded download page.
- Dark gaming visual design with original CSS-built decorative artwork.
- Live release and asset discovery from the public GitHub Releases API.
- Platform matching for Windows, macOS, Linux, and Android APKs.
- Draft and prerelease builds are excluded from public download buttons.
- Downloads link directly to published release assets; files are not rehosted or repackaged.
- Keyboard focus states, semantic landmarks, descriptive links, and reduced-motion support.
- No AI integrations, backend, account system, or tracking.

## Local preview

Open `index.html` in a browser, or serve the folder with any static web server.

## Deployment

Deploy the repository root as a static site on Vercel, Netlify, GitHub Pages, or any static host. No build command or install step is required.

## Release source

The page reads published releases from the Veloce release repository through the public GitHub API. New supported installers appear automatically after a release is published. Draft and prerelease builds are intentionally excluded.

## Files

- `index.html` — page structure and content
- `styles.css` — design tokens, visual design, responsive layout, and component states
- `app.js` — release lookup, platform detection, and asset selection
- `favicon.svg` — Veloce site icon
