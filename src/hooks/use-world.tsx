import { AVATAR_LIST, GRID_CELL_SIZE, HALF_GRID_CELL_SIZE } from "@/constants";
import { useViverseAvatarList } from "@react-three/viverse";
import { Vector3 } from "three";
import { create } from "zustand";

export type AvatarList = ReturnType<typeof useViverseAvatarList>;
export type AvatarItem = Partial<NonNullable<AvatarList>[number]> & {
  id: number | string;
  vrmUrl: string;
  headIconUrl: string;
};

interface WorldState {
  avatar: AvatarItem;
  characterPosition: Vector3;
  gridPosition: { x: number; y: number };
  gridSize: { x: number; y: number };

  setAvatar: (avatar: AvatarItem) => void;
  computeCharacterCell: (postion: Vector3) => void;
}

export const useWorld = create<WorldState>((set, get) => ({
  avatar: AVATAR_LIST[0],
  characterPosition: new Vector3(0, 0, 0),
  gridPosition: { x: 0, y: 0 },
  gridSize: { x: 3, y: 3 },

  setAvatar: (avatar) => set({ avatar }),

  computeCharacterCell: (position: Vector3) => {
    const newCellX = Math.floor((position.x + HALF_GRID_CELL_SIZE) / GRID_CELL_SIZE);
    const newCellZ = Math.floor((position.z + HALF_GRID_CELL_SIZE) / GRID_CELL_SIZE);

    const { gridPosition } = get();

    if (newCellX !== gridPosition.x || newCellZ !== gridPosition.y) {
      console.log("New Cell:", newCellX, newCellZ);
      set({ gridPosition: { x: newCellX, y: newCellZ } });
    }

    get().characterPosition.copy(position);
  },

  loadData: async () => {
  },
}));
