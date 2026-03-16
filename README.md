# Pixel Booth

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Vite](https://img.shields.io/badge/Vite-7.x-646CFF?logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.182-black?logo=three.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1-38B2AC?logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5.x-4B5563)

> A browser-based 3D avatar photo booth with an infinite room grid.

Explore rooms, customize poses and props, and capture snapshots that appear on in-world frames.

---

# 🖼️ Preview / Screenshot

![Preview](preview/screenshot.png)

---

# 🎯 What This Project Is

- Purpose: a 3D photo booth experience rendered in the browser.
- Main capabilities: avatar selection (Viverse or local list), pose/item/theme customization, photo capture, and an in-world photo wall with a local leaderboard.
- Intended use cases: interactive demos, events, or creative avatar showcases.

---

# 🧰 Tech Stack

## Core Framework

- React
- Vite

## 3D / Rendering

- Three.js
- @react-three/fiber
- @react-three/drei

## UI / Styling

- Tailwind CSS
- tailwind-merge
- react-icons

## State Management

- Zustand

## Platform SDKs

- @react-three/viverse (Viverse avatars/login)

## Tooling

- TypeScript
- ESLint
- Prettier
- @vitejs/plugin-react-swc

---

# 🧭 Architecture Overview

Pixel Booth is a single-page React app. A central Zustand store owns world state (mode, avatar, grid position, photos). The 3D scene is rendered with React Three Fiber and Viverse components. Photos are captured from the WebGL canvas and stored in IndexedDB; the leaderboard is derived from IndexedDB and cached in localStorage.

```mermaid
graph TD
User --> UI[React UI]
UI --> Store[Zustand Store]
Store --> Scene[React Three Fiber Scene]
Store --> IndexedDB[(IndexedDB Photos)]
Store --> LocalStorage[(Leaderboard Cache)]
UI --> Viverse[Viverse SDK]
Scene --> Assets[GLB/Images/Audio]
```

---

# 🗂️ Project Structure

```
.
├─ preview/
├─ public/
├─ src/
│  ├─ assets/
│  ├─ components/
│  ├─ constants/
│  ├─ hooks/
│  ├─ utils/
│  ├─ App.tsx
│  ├─ index.css
│  └─ main.tsx
├─ .env.example
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

- `preview/` static screenshots for documentation.
- `public/` static public assets served by Vite.
- `src/` application source code (3D scene, UI, state, assets, utilities).
- `.env.example` environment variable template.
- `vite.config.ts` Vite build configuration (base path, GLB asset handling).

---

# 🧩 Core Modules

**`src/App.tsx`**
Purpose: application entry that wires Viverse, UI, and the 3D canvas.
Interactions: calls `useWorld.loadPhotos()` on mount; renders `UI`, `GLCapturer`, and `Experience`.
Design decisions: uses `preserveDrawingBuffer` on the WebGL renderer to enable screenshots.

**`src/hooks/use-world.tsx`**
Purpose: central Zustand store for world state and behaviors.
Interactions: used across UI and scene components; reads/writes IndexedDB and localStorage; manages audio playback.
Design decisions: captures screenshots by drawing the WebGL canvas into an offscreen canvas, stores PNGs in IndexedDB, and recomputes the leaderboard from DB records.

**`src/components/experience.tsx`**
Purpose: core scene composition (lights, environment, character, and mode switching).
Interactions: reads store state for avatar, theme, and mode; switches between `InfiniteWorld` and `PhotoBooth`.
Design decisions: light target follows the character; fog and background color are theme-driven.

**`src/components/infinite-world.tsx`**
Purpose: renders a grid of rooms that shifts as the player moves to simulate an infinite world.
Interactions: uses `gridPosition` and `gridSize` from the store; embeds `Room` and `FrameColliders`.
Design decisions: centers the grid on the player and uses physics bodies for room collisions.

**`src/components/room.tsx`**
Purpose: loads room GLB assets and renders photo frames as textured meshes.
Interactions: pulls per-room photo data from the store; writes selected frame state back to the store.
Design decisions: maps frame IDs to photos and uses a texture loader with `Blob` URLs for captured images.

**`src/components/photo-booth.tsx`**
Purpose: photo booth mode with camera controls, gradient background, poses, and props.
Interactions: uses store state for avatar, pose, theme, and item; attaches props to avatar bones.
Design decisions: custom shader for background gradient and Mixamo bone mapping for animations.

**`src/components/ui/index.tsx`**
Purpose: HUD and menus for login, avatar selection, pose/item/theme pickers, and actions.
Interactions: binds UI actions to store methods; uses Viverse login/profile when configured.
Design decisions: keyboard shortcuts for common actions and mode-specific controls.

**`src/components/frame-colliders.tsx`**
Purpose: interactive frame hitboxes with a custom shader-based hover effect.
Interactions: updates `hoveredFrame` in the store via physics sensors.
Design decisions: uses a custom shader material for animated hover feedback.

**`src/utils/pocket-indexed.ts`**
Purpose: minimal IndexedDB wrapper for storing photo records.
Interactions: used by `use-world.tsx` and `use-pocket.tsx` to persist and query photos.
Design decisions: auto-incrementing keys and ISO timestamping on create/update.

---

# 🔁 Runtime Flow

```mermaid
sequenceDiagram
User->>UI: Open photo booth
UI->>Store: setMode("photo")
Store->>Scene: PhotoBooth visible
User->>UI: Take Photo
UI->>Store: saveScreenshotAndUpload()
Store->>WebGL: Read canvas pixels
Store->>IndexedDB: Store PNG blob
IndexedDB-->>Store: Record stored
Store->>UI: Refresh photos + leaderboard
Store->>Scene: Return to explore mode
```

---

# ⚙️ Setup & Installation

Prerequisites:

- Node.js (for Vite tooling)

Install dependencies:

```bash
npm install
```

---

# ▶️ Running the Project

Development server:

```bash
npm run dev
```

Production build:

```bash
npm run build
```

Preview production build locally:

```bash
npm run preview
```

---

# 🧪 Configuration

| Variable | Description | Required |
| -------- | ----------- | -------- |
| `VITE_VIVERSE_APP_ID` | Viverse app client ID used for login and avatar APIs. | No (required to enable Viverse login) |
| `VITE_BASE_PATH` | Base path for deployed assets (used by Vite `base`). | No |

---

# 🚀 Usage

- Open the app in the browser.
- Pick an avatar and explore the room grid.
- Approach a frame and open photo booth mode.
- Choose a pose, item, and theme, then take a photo.
- Your snapshot appears on the room frame and updates the local leaderboard.

---

# ⚠️ Limitations

- Photos and leaderboard data are stored locally in the browser (IndexedDB + localStorage), so they do not sync across devices or users.
- No backend or cloud persistence is implemented.
- Requires a browser with WebGL and IndexedDB support.

---

# 🌱 Future Improvements (Optional)

- Add remote persistence and shared leaderboards.
- Allow exporting or sharing captured photos.
- Improve asset loading and error handling for offline or low-bandwidth scenarios.

---

# 📄 License

MIT License. See [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE).
