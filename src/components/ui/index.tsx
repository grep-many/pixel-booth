import { useWorld } from "@/hooks";
import { AvatarPicker } from "./avatar-picker";
import { useViverseLogin, useViverseProfile } from "@react-three/viverse";
import { useCallback } from "react";
import { VITE_VIVERSE_APP_ID } from "@/constants";

export const UI = () => {
  const profile = useViverseProfile();
  const login = useViverseLogin();

  const saveScreenshotAndUpload = useWorld((state) => state.saveScreenshotAndUpload);
  const uploading = useWorld((state) => state.uploading);
  const hoveredFrame = useWorld((state) => state.hoveredFrame);

  const handleTakeScreenshot = useCallback(() => {
    if (uploading) return;

    if (!hoveredFrame) {
      alert("Please look at a frame before taking a screenshot!");
      return;
    }

    // Pass the profile data directly. If profile is null, use fallback.
    const userData = {
      name: profile?.name || "Anonymous",
      activeAvatar: {
        headIconUrl: profile?.activeAvatar?.headIconUrl || "https://picsum.photos/200",
      },
    };

    saveScreenshotAndUpload(userData);
  }, [profile, saveScreenshotAndUpload, uploading, hoveredFrame]);

  return (
    <div className="pointer-events-auto absolute bottom-3 left-3 z-1000 flex flex-col gap-3">
      {!profile && VITE_VIVERSE_APP_ID && (
        <button
          className="rounded bg-blue-600 px-4 py-2 text-white shadow-lg transition-colors hover:bg-blue-700"
          onClick={() => login()}
        >
          Login to Save
        </button>
      )}

      <button
        disabled={uploading}
        className={`rounded px-4 py-2 text-white shadow-lg transition-all ${
          uploading
            ? "cursor-not-allowed bg-gray-500"
            : "bg-green-600 hover:bg-green-700 active:scale-95"
        }`}
        onClick={handleTakeScreenshot}
      >
        {uploading ? "Uploading..." : "Take Screenshot"}
      </button>

      <AvatarPicker />

      {/* Visual Debugger (Optional: remove after testing) */}
      <div className="rounded bg-black/50 p-1 text-[10px] text-white">
        Target Frame: {hoveredFrame || "None"}
      </div>
    </div>
  );
};
