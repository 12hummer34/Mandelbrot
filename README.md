# Mandelbrot WASM Frontend Prototype

Dieses Repo enthält ein WebAssembly-Frontend als Prototyp für eine Mandelbrot-basierte Activity-Map.

## Start

1. Rust WASM bauen:

```bash
cd wasm
wasm-pack build --target web
```

2. Statischen Webserver starten (im Repo-Root):

```bash
python3 -m http.server 8080
```

3. Öffnen: `http://localhost:8080`

## Features

- Mandelbrot-Background wird in WASM berechnet.
- Aktivitäts-Pulse mit Half-Life-Decay werden in WASM bewertet.
- Frontend-only, vorbereitet für spätere echte Geo-Daten.
