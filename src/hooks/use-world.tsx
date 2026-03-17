import { create } from "zustand";
import { Vector3 } from "three";
import { AVATAR_LIST, GRID_CELL_SIZE, HALF_GRID_CELL_SIZE, items, poses, themes } from "@/constants";
import { PocketIndexed, type PBData } from "@/utils";
import * as THREE from "three";
import {
  ActionMP3,
  AmbientMusicMP3,
  PhotoBoothMusicMP3,
  ShutterMP3,
  SwitchModeMP3,
} from "@/assets";

// --- Audio Management ---
const audios = {
  action: new Audio(ActionMP3),
  shutter: new Audio(ShutterMP3),
  switchMode: new Audio(SwitchModeMP3),
  ambientMusic: Object.assign(new Audio(AmbientMusicMP3), { loop: true }),
  photoBoothMusic: Object.assign(new Audio(PhotoBoothMusicMP3), { loop: true }),
};

// --- Types ---
interface LeaderboardEntry {
  username: string;
  value: number;
  rank: number;
}

type Avatar = (typeof AVATAR_LIST)[number];
type Pose = (typeof poses)[number];
type Theme = (typeof themes)[number];
type Item = (typeof items)[number];

interface WorldState {
  avatar: Avatar;
  pose: Pose;
  theme: Theme;
  item: Item | null;
  mode: "explore" | "photo";
  uploading: boolean;
  menuPanelOpened: string | null;

  characterPosition: Vector3;
  gridPosition: { x: number; y: number };
  gridSize: { x: number; y: number };
  hoveredFrame: string | null;

  photos: Record<string, PBData[]>;
  leaderboard: LeaderboardEntry[] | null;
  gl: THREE.WebGLRenderer | null;

  setAvatar: (avatar: Avatar) => void;
  setPose: (pose: Pose) => void;
  setTheme: (theme: Theme) => void;
  setItem: (item: Item | null) => void;
  setGl: (gl: THREE.WebGLRenderer | null) => void;
  setHoveredFrame: (frame: string | null) => void;
  setMode: (mode: "explore" | "photo") => void;
  setMenuPanelOpened: (panel: string | null) => void;
  computeCharacterCell: (position: Vector3) => void;

  loadPhotos: () => Promise<void>;
  saveScreenshotAndUpload: (profile: {
    name: string;
    activeAvatar: { headIconUrl: string };
  }) => Promise<void>;
  syncLeaderboardFromDB: () => Promise<void>;
}

const db = new PocketIndexed("pixel-booth-photos");

export const useWorld = create<WorldState>((set, get) => ({
  avatar: AVATAR_LIST[0],
  pose: poses[0],
  theme: themes[0],
  item: null,
  mode: "explore",
  uploading: false,
  menuPanelOpened: null,

  characterPosition: new Vector3(0, 0, 0),
  gridPosition: { x: 0, y: 0 },
  gridSize: { x: 3, y: 3 },
  hoveredFrame: null,
  photos: {},
  leaderboard: null,
  gl: null,

  setAvatar: (avatar) => set({ avatar }),
  setPose: (pose) => set({ pose }),
  setTheme: (theme) => set({ theme }),
  setItem: (item) => set({ item }),
  setGl: (gl) => set({ gl }),

  setMenuPanelOpened: (panel) => {
    const current = get().menuPanelOpened;
    // If the user presses the same key/button, close it; otherwise switch to the new panel
    set({ menuPanelOpened: current === panel ? null : panel });
  },

  setHoveredFrame: (frame) => {
    const { mode, hoveredFrame } = get();
    if (mode === "photo") return;
    if (frame && frame !== hoveredFrame) {
      audios.action.play().catch(() => {});
    }
    set({ hoveredFrame: frame });
  },

  setMode: (mode) => {
    if (mode === "photo") {
      audios.switchMode.play();
      audios.ambientMusic.pause();
      audios.photoBoothMusic.currentTime = 0;
      audios.photoBoothMusic.play().catch(() => {});
    } else {
      audios.photoBoothMusic.pause();
      audios.ambientMusic.currentTime = 0;
      audios.ambientMusic.play().catch(() => {});
    }
    set({ mode });
  },

  computeCharacterCell: (position) => {
    const newCellX = Math.floor((position.x + HALF_GRID_CELL_SIZE) / GRID_CELL_SIZE);
    const newCellZ = Math.floor((position.z + HALF_GRID_CELL_SIZE) / GRID_CELL_SIZE);
    const { gridPosition } = get();

    if (newCellX !== gridPosition.x || newCellZ !== gridPosition.y) {
      set({ gridPosition: { x: newCellX, y: newCellZ } });
    }
    get().characterPosition.copy(position);
  },

  loadPhotos: async () => {
    const records = await db.getFullList();
    const orderedPhotos: Record<string, PBData[]> = {};

    records.forEach((photo) => {
      const key = `${photo.cellX},${photo.cellY}`;
      if (!orderedPhotos[key]) orderedPhotos[key] = [];
      orderedPhotos[key].push(photo);
    });

    set({ photos: orderedPhotos });
    // After loading photos, update the leaderboard counts automatically
    await get().syncLeaderboardFromDB();
  },

  /**
   * REWRITTEN: Syncs leaderboard by counting actual records in IndexedDB
   * This ensures LocalStorage matches the truth in the database.
   */
  syncLeaderboardFromDB: async () => {
    const records = await db.getFullList();
    const counts: Record<string, number> = {};

    // Aggregate counts by username
    records.forEach((r) => {
      counts[r.username] = (counts[r.username] || 0) + 1;
    });

    // Sort and format for UI
    const sorted = Object.entries(counts)
      .map(([username, value]) => ({ username, value }))
      .sort((a, b) => b.value - a.value)
      .map((item, index) => ({ ...item, rank: index + 1 }));

    // Sync back to LocalStorage for persistence/cache
    localStorage.setItem("pixel_booth_leaderboard", JSON.stringify(counts));
    set({ leaderboard: sorted });
  },

  saveScreenshotAndUpload: async (profile) => {
    const gl = get().gl;
    if (!gl) return;

    set({ uploading: true });
    audios.shutter.play();

    const size = Math.min(gl.domElement.width, gl.domElement.height);
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(
      gl.domElement,
      (gl.domElement.width - size) / 2,
      (gl.domElement.height - size) / 2,
      size,
      size,
      0,
      0,
      1024,
      1024,
    );

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      await db.create({
        cellX: get().gridPosition.x,
        cellY: get().gridPosition.y,
        frame: get().hoveredFrame || "default",
        username: profile.name,
        headIconUrl: profile.activeAvatar.headIconUrl,
        photo: blob,
      });

      // Refresh both photos and the leaderboard from the single source of truth (DB)
      await get().loadPhotos();

      set({ hoveredFrame: null, uploading: false });
      get().setMode("explore");
    }, "image/png");
  },
}));

// Initialize
useWorld.getState().loadPhotos();

// Global Interaction Listener
window.addEventListener(
  "click",
  () => {
    const music = audios.ambientMusic;
    if (music.paused) music.play().catch(() => {});
  },
  { once: true },
);
