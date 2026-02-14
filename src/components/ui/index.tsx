import { useWorld } from "@/hooks";
import { AvatarPicker } from "./avatar-picker";
import { useViverseLogin, useViverseProfile } from "@react-three/viverse";
import { useCallback } from "react";

// Match exactly what the hook expects: { name, activeAvatar: { headIconUrl } }
interface SimpleUser {
  name: string;
  activeAvatar: {
    headIconUrl: string;
  };
  isAnonymous: boolean;
}

export const UI = () => {
  const profile = useViverseProfile();
  const login = useViverseLogin();
  const saveScreenshotAndUpload = useWorld((state) => state.saveScreenshotAndUpload);

  // Map the profile to our SimpleUser shape
  const user: SimpleUser = profile
    ? {
        name: profile.name,
        activeAvatar: {
          headIconUrl: profile.activeAvatar?.headIconUrl ?? "https://picsum.photos/200",
        },
        isAnonymous: false,
      }
    : {
        name: "Anonymous",
        activeAvatar: {
          headIconUrl: "https://picsum.photos/200",
        },
        isAnonymous: true,
      };

  const handleTakeScreenshot = useCallback(() => {
    // We pass only the part the hook expects
    saveScreenshotAndUpload({
      name: user.name,
      activeAvatar: user.activeAvatar,
    });
  }, [user, saveScreenshotAndUpload]);

  return (
    <div className="absolute bottom-3 left-3 z-1000 flex flex-col gap-3">
      {user.isAnonymous && (
        <button
          className="rounded bg-blue-500 px-4 py-2 text-white shadow-lg"
          onClick={() => login()}
        >
          Login
        </button>
      )}
      <button
        className="rounded bg-green-500 px-4 py-2 text-white shadow-lg"
        onClick={handleTakeScreenshot}
      >
        Take Screenshot
      </button>
      <AvatarPicker />
    </div>
  );
};
