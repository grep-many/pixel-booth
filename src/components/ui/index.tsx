import React, { useCallback, useEffect, useMemo } from "react";
import { useViverseLogin, useViverseProfile } from "@react-three/viverse";
import { CgSpinner } from "react-icons/cg";
import { FaCameraRetro } from "react-icons/fa";
import { GiPointyHat } from "react-icons/gi";
import { IoIosExit } from "react-icons/io";
import { IoHelp } from "react-icons/io5";
import { MdEmojiPeople, MdOutlineInvertColors } from "react-icons/md";
import { PiRankingLight } from "react-icons/pi";
import { twMerge } from "tailwind-merge";
import { useWorld } from "@/hooks";
import { AvatarPicker } from "./avatar-picker";
import { Help } from "./help";
import { ItemPicker } from "./item-picker";
import { Leaderboard } from "./leaderboard";
import { PosePicker } from "./pose-picker";
import { ThemePicker } from "./theme-picker";
import { VITE_VIVERSE_APP_ID } from "@/constants";

// --- Types ---
interface MenuButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  shortcut?: string;
}

const anonymousUser = {
  name: "Anonymous",
  activeAvatar: { headIconUrl: "https://picsum.photos/200" },
  anonymous: true,
} as const;

// --- Main UI Component ---
export const UI: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      <Help />
      <PhotoFrame />
      <MenuButtons />
      <AvatarPicker />
      <Leaderboard />
      <ActionButton />
      <PosePicker />
      <ItemPicker />
      <ThemePicker />
    </div>
  );
};

// --- Sub-Components ---

const ActionButton: React.FC = () => {
  const hoveredFrame = useWorld((state) => state.hoveredFrame);
  const mode = useWorld((state) => state.mode);
  const setMode = useWorld((state) => state.setMode);

  const isVisible = mode === "explore" && !!hoveredFrame;

  return (
    <MenuButton
      shortcut="e"
      onClick={() => isVisible && setMode("photo")}
      className={twMerge(
        "fixed top-1/2 left-2/3 w-auto px-4 text-xs font-black uppercase transition-all duration-500",
        !isVisible && "pointer-events-none translate-y-10 scale-75 opacity-0",
      )}
    >
      Open Photo Booth
    </MenuButton>
  );
};

const MenuButtons: React.FC = () => {
  const viverseProfile = useViverseProfile();
  const login = useViverseLogin();

  const { avatar, mode, setMode, uploading, setMenuPanelOpened, saveScreenshotAndUpload } =
    useWorld();

  /**
   * FIX: Correcting the Truthy check.
   * If viverseProfile is null/undefined, we use the fallback object.
   */
  const user = useMemo(
    () => (viverseProfile ? { ...viverseProfile, anonymous: false } : anonymousUser),
    [viverseProfile],
  );

  const handleExit = useCallback(() => {
    setMode("explore");
    setMenuPanelOpened(null);
  }, [setMode, setMenuPanelOpened]);

  const handleTakePicture = useCallback(() => {
    // FIX: Fallback strings to ensure 'string' type and handle null activeAvatar
    const name = user.name ?? "Anonymous";
    const headIconUrl =
      avatar?.headIconUrl ?? user.activeAvatar?.headIconUrl ?? "https://picsum.photos/200";

    saveScreenshotAndUpload({
      name,
      activeAvatar: { headIconUrl },
    });
  }, [user, avatar, saveScreenshotAndUpload]);

  return (
    <div className="pointer-events-none fixed bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-4">
      {uploading ? (
        <div className="rounded-full bg-black/50 p-4 backdrop-blur-md">
          <CgSpinner className="animate-spin text-3xl text-white" />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4">
            {mode === "explore" && VITE_VIVERSE_APP_ID && user.anonymous && (
              <MenuButton
                onClick={login}
                className="w-auto bg-blue-600/80 px-4 text-xs font-black uppercase"
              >
                Login
              </MenuButton>
            )}

            <MenuButton onClick={() => setMenuPanelOpened("avatar")} shortcut="C">
              <img
                src={avatar?.headIconUrl ?? user.activeAvatar?.headIconUrl}
                alt="Avatar"
                className="h-full w-full rounded-2xl object-cover"
              />
            </MenuButton>

            {mode === "explore" && (
              <>
                <MenuButton onClick={() => setMenuPanelOpened("leaderboard")} shortcut="L">
                  <PiRankingLight />
                </MenuButton>
                <MenuButton onClick={() => setMenuPanelOpened("help")} shortcut="H">
                  <IoHelp />
                </MenuButton>
              </>
            )}

            {mode === "photo" && (
              <>
                <MenuButton onClick={() => setMenuPanelOpened("pose")} shortcut="P">
                  <MdEmojiPeople />
                </MenuButton>
                <MenuButton onClick={() => setMenuPanelOpened("item")} shortcut="I">
                  <GiPointyHat />
                </MenuButton>
                <MenuButton onClick={() => setMenuPanelOpened("theme")} shortcut="F">
                  <MdOutlineInvertColors />
                </MenuButton>
                <MenuButton onClick={handleExit} shortcut="q" className="bg-red-500/50">
                  <IoIosExit />
                </MenuButton>
              </>
            )}
          </div>

          {mode === "photo" && (
            <MenuButton
              onClick={handleTakePicture}
              shortcut="k"
              className="flex w-auto items-center gap-3 bg-white px-6 text-black hover:scale-105 active:scale-95"
            >
              <FaCameraRetro className="text-2xl" />
              <span className="text-sm font-black uppercase">Take Photo</span>
            </MenuButton>
          )}
        </>
      )}
    </div>
  );
};

const PhotoFrame: React.FC = () => {
  const mode = useWorld((state) => state.mode);

  return (
    <div
      className={twMerge(
        "pointer-events-none absolute inset-0 h-full w-full bg-black/20 transition-opacity duration-700",
        mode === "photo" ? "opacity-100" : "opacity-0",
      )}
    >
      <svg className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <mask id="squareMask">
            <rect width="100%" height="100%" fill="white" />
            <rect
              fill="black"
              style={{
                width: "min(100vw, 100vh)",
                height: "min(100vw, 100vh)",
                x: "calc((100vw - min(100vw, 100vh)) / 2)",
                y: "calc((100vh - min(100vw, 100vh)) / 2)",
              }}
            />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.6)" mask="url(#squareMask)" />
      </svg>
    </div>
  );
};

const MenuButton: React.FC<MenuButtonProps> = ({ children, className, onClick, shortcut }) => {
  useEffect(() => {
    if (!shortcut || !onClick) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === shortcut.toLowerCase() || e.key === "Escape") {
        onClick();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcut, onClick]);

  return (
    <button
      className={twMerge(
        "group pointer-events-auto relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border border-white/30 bg-gray-500/30 text-3xl text-white opacity-90 shadow-md shadow-black/20 backdrop-blur-lg transition-all duration-300 hover:scale-110 hover:opacity-100",
        className,
      )}
      onClick={onClick}
    >
      {children}
      {!!shortcut && (
        <span className="absolute -top-1.5 -right-1.5 z-10 flex h-5 w-fit items-center justify-center rounded-md border border-white/20 bg-zinc-900 p-1 text-[10px] font-bold text-white transition-colors group-hover:bg-white group-hover:text-black">
          {shortcut.toUpperCase()}
        </span>
      )}
    </button>
  );
};
