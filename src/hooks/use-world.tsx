import { AVATAR_LIST } from "@/constants";
import { useViverseAvatarList } from "@react-three/viverse";
import { create } from "zustand";

export type AvatarList = ReturnType<typeof useViverseAvatarList>;
export type AvatarItem = Partial<NonNullable<AvatarList>[number]> & {
  id: number|string;
  vrmUrl: string;
  headIconUrl: string;
};

interface WorldState {
  avatar: AvatarItem;
  setAvatar: (avatar: AvatarItem) => void;
}

export const useWorld = create<WorldState>((set) => ({
  avatar: AVATAR_LIST[0],
  setAvatar: (avatar) => set({ avatar }),
}));
