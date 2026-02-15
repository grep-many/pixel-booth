import React from "react";
import { MdOutlineInvertColors } from "react-icons/md";
import { useWorld } from "@/hooks";
import { themes } from "@/constants"; // Assuming you exported the themes array from constants
import { MenuPanel } from "./menu-panel";

// --- Types ---
interface Theme {
  name: string;
  from: string;
  to: string;
}

export const ThemePicker: React.FC = () => {
  const themePickerOpened = useWorld((state) => state.menuPanelOpened === "theme");
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);
  const currentTheme = useWorld((state) => state.theme);
  const setTheme = useWorld((state) => state.setTheme);

  return (
    <MenuPanel
      title={
        <div className="flex items-center gap-2">
          <MdOutlineInvertColors className="text-pink-400" />
          <span>Atmosphere</span>
        </div>
      }
      description="Set the mood with lighting and background gradients."
      visible={themePickerOpened}
      onClose={() => setMenuPanelOpened(null)}
    >
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
        {themes.map((theme: Theme) => {
          const isSelected = currentTheme.name === theme.name;

          return (
            <button
              key={theme.name}
              onClick={() => setTheme(theme)}
              className={`group relative flex items-center gap-4 rounded-2xl border p-3 transition-all duration-300 ${
                isSelected
                  ? "border-white/40 bg-white/20 shadow-lg ring-2 shadow-black/20 ring-white/50"
                  : "border-white/5 bg-black/20 hover:border-white/20 hover:bg-white/10"
              } `}
            >
              {/* Theme Preview Circle */}
              <div
                className="h-12 w-12 shrink-0 rounded-full border-2 border-white/20 shadow-inner"
                style={{
                  background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`,
                }}
              />

              <div className="flex flex-col items-start overflow-hidden">
                <p className={`truncate font-bold ${isSelected ? "text-white" : "text-white/70"}`}>
                  {theme.name}
                </p>
                <div className="mt-1 flex gap-1">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.from }} />
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.to }} />
                </div>
              </div>

              {isSelected && (
                <div className="absolute top-2 right-2 h-2 w-2 animate-pulse rounded-full bg-green-400" />
              )}
            </button>
          );
        })}
      </div>
    </MenuPanel>
  );
};
