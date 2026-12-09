# Chatly 3D — Prototype 0.1

A small original arcade 3D motorcycle game prototype. This is a safe, fictional arcade experience; do not try stunts from games in real life.

## Current prototype
- Three.js 3D scene, bike, camera, flat arcade circuit and collectible tokens
- Keyboard and touchscreen controls
- Installable PWA shell
- Capacitor Android wrapper setup
- Electron Windows desktop setup
- Optional WebSocket multiplayer presence/movement server

## Run the web game
Run a local static server from the repository root (for example `npx http-server . -p 8080`) and open the local address it prints. The Three.js library is currently loaded from a CDN, so the first launch needs internet.

## Multiplayer
The repository includes a basic WebSocket presence server in `server/`. From that folder run:
```sh
npm install
npm start
```
It listens on port 8081 by default. Deploy it to a WebSocket-capable hosting service, then set `window.CHATLY_WS_URL = "wss://YOUR-SERVER"` before `game.js` in `index.html`. This starter only syncs player positions; it is not production-ready and does not securely authenticate players or save currency. Do not expose it as a trusted economy server yet.

## Android APK
Install Node.js and Android Studio/Android SDK on a computer:
```sh
npm install
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio use Build > Build APK(s). The generated native `android/` project is created locally and can be committed after checking it.

## Windows app
```sh
npm install
npm run desktop:dev
npm run desktop:build
```
The Windows build requires a Windows computer with the project dependencies installed.

## Chatly ID
The login button is currently a placeholder. Connect it only through the official Chatly ID sign-in flow using a verified redirect URL and server-side token validation. Never put private client secrets in this repository or ask players to type their Chatly ID password into this game.

## Planned
- Chatly ID OAuth/redirect integration
- Authenticated private rooms and friend invites
- Server-authoritative profile and currency
- Garage, bike collection and saved settings
- CI builds for Android and Windows
