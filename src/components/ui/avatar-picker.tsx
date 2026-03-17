import React from "react";
import { MdPersonSearch } from "react-icons/md";
import { useWorld } from "@/hooks";
import { AVATAR_LIST, type Avatar } from "@/constants";
import { useViverseAvatarList } from "@react-three/viverse";
import { MenuPanel } from "./menu-panel";

export const AvatarPicker: React.FC = () => {
  const avatarPickerOpened = useWorld((state) => state.menuPanelOpened === "avatar");
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);
  const currentAvatar = useWorld((state) => state.avatar);
  const setAvatar = useWorld((state) => state.setAvatar);

  // Use Viverse list if available, fallback to your constants
  const viverseAvatars = useViverseAvatarList();
  const avatarList: Avatar[] = viverseAvatars?.length ? viverseAvatars : AVATAR_LIST;

  return (
    <MenuPanel
      title={
        <div className="flex items-center gap-2">
          <MdPersonSearch className="text-blue-400" />
          <span>Avatar Selection</span>
        </div>
      }
      description="Choose your identity for the photo booth."
      visible={avatarPickerOpened}
      onClose={() => setMenuPanelOpened(null)}
    >
      <div className="grid grid-cols-3 gap-3 p-4 sm:grid-cols-4">
        {avatarList.map((avatar) => {
          const isSelected = currentAvatar?.id === avatar.id;

          return (
            <button
              key={avatar.id}
              onClick={() => setAvatar(avatar)}
              className={`group relative flex flex-col items-center justify-center rounded-2xl border p-2 transition-all duration-300 ${
                isSelected
                  ? "border-white/40 bg-white/20 shadow-lg ring-2 ring-white/50"
                  : "border-white/5 bg-black/20 hover:border-white/20 hover:bg-white/10"
              }`}
            >
              {/* Avatar Preview */}
              <div className="relative h-20 w-20 overflow-hidden rounded-xl bg-linear-to-b from-white/10 to-transparent">
                <img
                  src={avatar.headIconUrl}
                  alt={"Avatar"}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              {isSelected && (
                <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-green-500 shadow-sm shadow-black/50">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-white" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </MenuPanel>
  );
};
