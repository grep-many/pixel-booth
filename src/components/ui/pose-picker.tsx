import React from "react";
import { MdEmojiPeople } from "react-icons/md";
import { useWorld } from "@/hooks";
import { poses } from "@/constants"; // Assuming your constants file has the poses array
import { MenuPanel } from "./menu-panel";

// --- Types ---
interface Pose {
  name: string;
  thumbnail: string;
  url: string;
}

export const PosePicker: React.FC = () => {
  const posePickerOpened = useWorld((state) => state.menuPanelOpened === "pose");
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);
  const currentPose = useWorld((state) => state.pose);
  const setPose = useWorld((state) => state.setPose);

  return (
    <MenuPanel
      title={
        <div className="flex items-center gap-2">
          <MdEmojiPeople className="text-blue-400" />
          <span>Pose Selection</span>
        </div>
      }
      description="Select an animation to strike a pose for your shot."
      visible={posePickerOpened}
      onClose={() => setMenuPanelOpened(null)}
    >
      <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3">
        {poses.map((pose: Pose) => {
          const isSelected = currentPose?.name === pose.name;

          return (
            <button
              key={pose.name}
              onClick={() => setPose(pose)}
              className={`group flex flex-col items-center gap-2 rounded-3xl border p-2 transition-all duration-300 ${
                isSelected
                  ? "border-white/40 bg-white/20 shadow-xl ring-2 ring-white/60"
                  : "border-white/5 bg-black/20 hover:border-white/20 hover:bg-white/10"
              } `}
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-zinc-800">
                <img
                  src={pose.thumbnail}
                  alt={pose.name}
                  className={`h-full w-full object-cover transition-transform duration-500 ${isSelected ? "scale-110" : "group-hover:scale-105"} `}
                />

                {/* Selected Overlay */}
                {isSelected && (
                  <div className="absolute inset-0 flex items-center justify-center bg-blue-500/20">
                    <div className="rounded-full bg-white p-1 text-black shadow-lg">
                      <MdEmojiPeople size={16} />
                    </div>
                  </div>
                )}
              </div>

              {/* Label */}
              <span
                className={`pb-1 text-xs font-black tracking-wider uppercase ${isSelected ? "text-white" : "text-white/50 group-hover:text-white/80"} `}
              >
                {pose.name}
              </span>
            </button>
          );
        })}
      </div>
    </MenuPanel>
  );
};
