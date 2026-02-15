import { AVATAR_LIST, GRID_CELL_SIZE, HALF_GRID_CELL_SIZE } from "@/constants";
import { useViverseAvatarList } from "@react-three/viverse";
import { Vector3, WebGLRenderer } from "three";
import { create } from "zustand";
import { PocketIndexed, type PBData } from "@/utils";
import {
  ActionMP3,
  AmbientMusicMP3,
  PhotoBoothMusicMP3,
  ShutterMP3,
  StandingGLB,
  StandingPoseWEBP,
  SwitchModeMP3,
} from "@/assets";

// Types for the Photo Booth features
export interface Pose {
  name: string;
  thumbnail: string;
  url: string;
}
export interface Theme {
  name: string;
  from: string;
  to: string;
}

interface WorldState {
  // Appearance & State
  avatar: any;
  pose: Pose;
  theme: Theme;
  mode: "explore" | "photo";
  uploading: boolean;

  // Positioning
  characterPosition: Vector3;
  gridPosition: { x: number; y: number };
  gridSize: { x: number; y: number };
  hoveredFrame: string | null;

  // Data
  photos: Record<string, PBData[]>; // Organized by "x,y" key
  gl: WebGLRenderer | null;

  // Actions
  setAvatar: (avatar: any) => void;
  setPose: (pose: Pose) => void;
  setTheme: (theme: Theme) => void;
  setGl: (gl: any) => void;
  setHoveredFrame: (frame: string | null) => void;
  setMode: (mode: "explore" | "photo") => void;
  computeCharacterCell: (position: Vector3) => void;

  // Database Actions
  loadPhotos: () => Promise<void>;
  saveScreenshotAndUpload: (profile: {
    name: string;
    activeAvatar: { headIconUrl: string };
  }) => Promise<void>;
}
export type AvatarList = ReturnType<typeof useViverseAvatarList>;
export type AvatarItem = Partial<NonNullable<AvatarList>[number]> & {
  id: number | string;
  vrmUrl: string;
  headIconUrl: string;
};

const pb = new PocketIndexed("pixel-booth-photos");

// Internal Audio Objects
const audios = {
  action: new Audio(ActionMP3),
  shutter: new Audio(ShutterMP3),
  switchMode: new Audio(SwitchModeMP3),
  ambientMusic: Object.assign(new Audio(AmbientMusicMP3), { loop: true }),
  photoBoothMusic: Object.assign(new Audio(PhotoBoothMusicMP3), { loop: true }),
};

export const useWorld = create<WorldState>((set, get) => ({
  avatar: AVATAR_LIST[0],
  pose: { name: "Standing", thumbnail: StandingPoseWEBP, url: StandingGLB }, // Initial Pose
  theme: { name: "Dreamy", from: "#9796f0", to: "#fbc7d4" },
  mode: "explore",
  uploading: false,
  characterPosition: new Vector3(0, 0, 0),
  gridPosition: { x: 0, y: 0 },
  gridSize: { x: 3, y: 3 },
  hoveredFrame: null,
  photos: {},
  gl: null,

  setAvatar: (avatar) => set({ avatar }),
  setPose: (pose) => set({ pose }),
  setTheme: (theme) => set({ theme }),
  setGl: (gl) => set({ gl }),

  setHoveredFrame: (frame) => {
    const { mode, hoveredFrame } = get();
    if (mode === "photo" && !frame) return;
    if (mode === "explore" && frame && frame !== hoveredFrame) {
      audios.action.play();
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
      console.log("New Cell:", newCellX, newCellZ);
      set({ gridPosition: { x: newCellX, y: newCellZ } });
    }
    get().characterPosition.copy(position);
  },

  loadPhotos: async () => {
    console.log("[World] Loading photos from DB...");
    const records = await pb.getFullList();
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
    const hoveredFrame = get().hoveredFrame;

    // FIX: If no frame is selected/hovered, don't save.
    if (!hoveredFrame) {
      console.warn("No frame selected. Looking at a frame is required to save.");
      return;
    }

    if (!gl) return console.warn("WebGL context not set");

    set({ uploading: true });
    audios.shutter.play();

    const size = Math.min(gl.domElement.width, gl.domElement.height);
    const sizeOutput = Math.min(size, 1024);
    const offsetX = (gl.domElement.width - size) / 2;
    const offsetY = (gl.domElement.height - size) / 2;

    const canvas = document.createElement("canvas");
    canvas.width = sizeOutput;
    canvas.height = sizeOutput;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(gl.domElement, offsetX, offsetY, size, size, 0, 0, sizeOutput, sizeOutput);

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      const photoData: Omit<PBData, "id" | "created" | "updated"> = {
        cellX: get().gridPosition.x,
        cellY: get().gridPosition.y,
        frame: hoveredFrame, // Will never be "default" now because of the check above
        username: profile.name,
        headIconUrl: profile.activeAvatar.headIconUrl,
        photo: blob,
      };

      await pb.create(photoData);
      await get().loadPhotos();

      set({ hoveredFrame: null, uploading: false });
      get().setMode("explore");
    }, "image/png");
  },
}));

// Start audio on first click
window.addEventListener("click", () => audios.ambientMusic.play(), { once: true });
