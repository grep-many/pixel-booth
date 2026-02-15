import { create } from "zustand";
import { Vector3 } from "three";
import { AVATAR_LIST, GRID_CELL_SIZE, HALF_GRID_CELL_SIZE, poses, themes } from "@/constants";
import { PocketIndexed, type PBData } from "@/utils";
import * as THREE from "three";
import {
  ActionMP3,
  AmbientMusicMP3,
  PhotoBoothMusicMP3,
  ShutterMP3,
  SwitchModeMP3,
} from "@/assets";

// Internal Audio Management
const audios = {
  action: new Audio(ActionMP3),
  shutter: new Audio(ShutterMP3),
  switchMode: new Audio(SwitchModeMP3),
  ambientMusic: Object.assign(new Audio(AmbientMusicMP3), { loop: true }),
  photoBoothMusic: Object.assign(new Audio(PhotoBoothMusicMP3), { loop: true }),
};

// Types for the Store
interface LeaderboardEntry {
  username: string;
  value: number;
  rank: number;
}

interface WorldState {
  // Appearance & State
  avatar: any;
  pose: any;
  item: any;
  theme: any;
  mode: "explore" | "photo";
  uploading: boolean;
  menuPanelOpened: string | null;

  // Positioning
  characterPosition: Vector3;
  gridPosition: { x: number; y: number };
  gridSize: { x: number; y: number };
  hoveredFrame: string | null;

  // Data
  photos: Record<string, PBData[]>;
  leaderboard: LeaderboardEntry[] | null;
  gl: THREE.WebGLRenderer | null;

  // Actions
  setAvatar: (avatar: any) => void;
  setPose: (pose: any) => void;
  setItem: (item: any) => void;
  setTheme: (theme: any) => void;
  setGl: (gl: any) => void;
  setHoveredFrame: (frame: string | null) => void;
  setMode: (mode: "explore" | "photo") => void;
  setMenuPanelOpened: (panel: string | null) => void;
  computeCharacterCell: (position: Vector3) => void;

  // Storage Actions (IndexedDB & LocalStorage)
  loadPhotos: () => Promise<void>;
  saveScreenshotAndUpload: (profile: {
    name: string;
    activeAvatar: { headIconUrl: string };
  }) => Promise<void>;
  loadLeaderboard: () => void;
  saveToLeaderboard: (username: string) => void;
}

const db = new PocketIndexed("pixel-booth-photos");

export const useWorld = create<WorldState>((set, get) => ({
  avatar: AVATAR_LIST[0],
  pose: poses[0],
  item: null,
  theme: themes[0],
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

  // Basic Setters
  setAvatar: (avatar) => set({ avatar }),
  setPose: (pose) => set({ pose }),
  setItem: (item) => set({ item }),
  setTheme: (theme) => set({ theme }),
  setGl: (gl) => set({ gl }),
  setMenuPanelOpened: (panel) => {
    const current = get().menuPanelOpened;
    set({ menuPanelOpened: current === panel ? null : panel });
  },

  setHoveredFrame: (frame) => {
    const { mode, hoveredFrame } = get();
    if (mode === "photo") return; // Lock frame selection in photo mode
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
      audios.photoBoothMusic.play();
    } else {
      audios.photoBoothMusic.pause();
      audios.ambientMusic.currentTime = 0;
      audios.ambientMusic.play();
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

  // INDEXED DB logic
  loadPhotos: async () => {
    const records = await db.getFullList();
    const orderedPhotos: Record<string, PBData[]> = {};

    records.forEach((photo) => {
      const key = `${photo.cellX},${photo.cellY}`;
      if (!orderedPhotos[key]) orderedPhotos[key] = [];
      orderedPhotos[key].push(photo);
    });

    set({ photos: orderedPhotos });
  },

  saveScreenshotAndUpload: async (profile) => {
    const gl = get().gl;
    if (!gl) return;

    set({ uploading: true });
    audios.shutter.play();

    const size = Math.min(gl.domElement.width, gl.domElement.height);
    const sizeOutput = Math.min(size, 1024);

    const canvas = document.createElement("canvas");
    canvas.width = sizeOutput;
    canvas.height = sizeOutput;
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
      sizeOutput,
      sizeOutput,
    );

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      // Save Photo to IndexedDB
      await db.create({
        cellX: get().gridPosition.x,
        cellY: get().gridPosition.y,
        frame: get().hoveredFrame || "default",
        username: profile.name,
        headIconUrl: profile.activeAvatar.headIconUrl,
        photo: blob,
      });

      // Update Local Stats (Leaderboard)
      get().saveToLeaderboard(profile.name);

      // Refresh state
      await get().loadPhotos();
      set({ hoveredFrame: null, uploading: false });
      get().setMode("explore");
    }, "image/png");
  },

  // LOCAL STORAGE Leaderboard logic
  loadLeaderboard: () => {
    const data = localStorage.getItem("pixel_booth_leaderboard");
    if (data) {
      const parsed = JSON.parse(data);
      // Sort by value descending
      const sorted = Object.entries(parsed)
        .map(([username, value]: any) => ({ username, value }))
        .sort((a, b) => b.value - a.value)
        .map((item, index) => ({ ...item, rank: index + 1 }));

      set({ leaderboard: sorted });
    }
  },

  saveToLeaderboard: (username: string) => {
    const data = localStorage.getItem("pixel_booth_leaderboard");
    const parsed = data ? JSON.parse(data) : {};

    // Increment photos taken count
    parsed[username] = (parsed[username] || 0) + 1;

    localStorage.setItem("pixel_booth_leaderboard", JSON.stringify(parsed));
    get().loadLeaderboard();
  },
}));

// Initialize
useWorld.getState().loadPhotos();
useWorld.getState().loadLeaderboard();

// Audio listener for initial interaction
window.addEventListener(
  "click",
  () => {
    audios.ambientMusic.play().catch(() => {});
  },
  { once: true },
);
