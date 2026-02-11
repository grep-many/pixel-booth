import { useViverseAvatarList } from "@react-three/viverse";
import { create } from "zustand";

export type AvatarList = ReturnType<typeof useViverseAvatarList>;
export type AvatarItem = NonNullable<AvatarList>[number];

interface WorldState {
  avatar: AvatarItem | null;
  setAvatar: (avatar: AvatarItem) => void;
}

export const useWorld = create<WorldState>((set) => ({
  avatar: null,
  setAvatar: (avatar) => set({ avatar }),
}));
