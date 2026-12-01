<div align="center">

# ascii-studio

**Zero-dependency, offline-first browser utility to convert local images and videos into real-time ASCII art.**

![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)
![Dependencies](https://img.shields.io/badge/dependencies-none-success.svg?style=flat-square)
![Platform](https://img.shields.io/badge/platform-web%20%2F%20client--side-lightgrey.svg?style=flat-square)

[Live Demo](https://env-team-dev.github.io/ascii-studio/) · [Report Bug](https://github.com/Env-Team-Dev/ascii-studio/issues) · [Request Feature](https://github.com/Env-Team-Dev/ascii-studio/issues)

</div>

---

## Preview

![ascii-studio interface preview](screenshot/1.png)

## Overview

`ascii-studio` processes media directly inside the browser using the HTML5 Canvas and MediaRecorder APIs. No files are uploaded to external servers, making it lightweight, private, and usable completely offline.

## Key Features

- **Multi-Media Processing:** Supports static images (`JPG`, `PNG`, `WebP`) and real-time video playback (`MP4`, `WebM`) via drag-and-drop or file picker.
- **Customizable Character Sets:** Switch between *Standard*, *Detailed*, *Unicode Blocks*, *Binary/Matrix*, and *Minimal* glyph ramps.
- **Terminal & Color Palettes:** Render in *Original RGB*, *Monochrome (Dark/Light)*, *Phosphor Green*, or *Amber Terminal*.
- **Real-Time Image Tuning:** Adjust column density, contrast, brightness, export font scaling, and luminance inversion on the fly.
- **Native Client-Side Export:**
  - Copy raw ASCII text directly to clipboard
  - Export plain text (`.txt`)
  - Export high-resolution raster image (`.png`)
  - Record and download full-cycle video output (`.webm`)

## Project Structure

```text
ascii-studio/
├── screenshot/
│   └── 1.png          # Application preview
├── index.html         # Layout and UI controls
├── style.css          # Dark monochrome theme & responsive grid
├── app.js             # Pixel sampling, luminance mapping & MediaRecorder logic
└── README.md
