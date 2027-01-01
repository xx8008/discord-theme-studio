# Discord Theme Studio

A lightweight, cross-platform (**Windows & Linux**) desktop visual theme builder and lossless `.theme.css` editor for **Equicord, Equibop, Vesktop, Vencord, and BetterDiscord** — built with **Tauri v2 (Rust), React, TypeScript, Vite, Tailwind CSS, and PostCSS**.

## Download (No Coding Needed)

Go to the [**Releases page**](https://github.com/xx8008/discord-theme-studio/releases/latest) and download the file for your computer:

- **Windows:** download `Discord Theme Studio_0.1.0_x64-setup.exe` (recommended) or the `.msi` installer and run it.
- **Linux:** download the `.deb` installer (Ubuntu/Debian/Mint) or the `.AppImage` (any distro — right-click → Properties → Allow executing as program, then double-click).

## Features
- **1:1 Interactive Discord Clone (Visual Refresh)** — hover any region to see bound CSS variables, click to edit, switch between `Inspect` and `Interact` modes, and preview `Main Chat`, `Profile Popout`, `Settings Modal`, and `Context Menu` overlays.
- **Lossless PostCSS AST Sync** — preserves `*//*` adjacent ASCII art banners, CRLF/LF line endings, quote styles, `@import` order, and inline comments byte-for-byte.
- **Smart Import & Custom Variable Auto-Discovery** — imports existing community `.theme.css` files (e.g. Neutron) and generates typed editors automatically.
- **Background, Wallpaper & Transparency Studio** — solid/gradient builder, URL & local image drag-and-drop with WebP Base64 auto-compression, OS Window Transparency mode, and per-region glass opacity/blur sliders.
- **30 Built-in Presets (20 Dark / 10 Light)** — grouped dropdown in **Tools**, plus font color pickers, one-click Google Fonts, `@import` manager, accent generator, and WCAG contrast checker.
- **Two-Way Live Code Drawer & Undo/Redo** — syntax-highlighted editor synced with the preview, non-blocking syntax warnings, `Ctrl+Z` / `Ctrl+Y` / `Ctrl+S` / `Ctrl+Shift+S`.
- **Cross-Platform Client Live Sync** — auto-detects client theme folders on **Windows** (`%APPDATA%\...`) and **Linux** (`$XDG_CONFIG_HOME` / `~/.config/...` + Flatpak paths), lets you choose an exact live save file path, writes atomically (`~150ms` debounce), and safely watches external edits via FNV-1a content hashing.

## Development

### Prerequisites
- Node.js 20+ & npm
- Rust toolchain (`rustup`)
- **Linux additional system packages (Ubuntu/Debian):**
  ```bash
  sudo apt-get update
  sudo apt-get install -y libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf
  ```

### Run & Test
```bash
npm install
npm test
cargo test --manifest-path src-tauri/Cargo.toml
npm run tauri dev
```

### Build Installers
```bash
npm run tauri build
```
- **Windows:** produces `.exe` (NSIS) and `.msi` in `src-tauri/target/release/bundle/`.
- **Linux:** produces `.AppImage` and `.deb` in `src-tauri/target/release/bundle/`.

GitHub Actions (`.github/workflows/build.yml`) automatically verifies tests and builds both Windows and Linux installers on push to `main` and version tags (`v*`).
