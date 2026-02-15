import React from "react";
import { CgSpinner } from "react-icons/cg";
import { PiRankingLight } from "react-icons/pi";
import { useWorld } from "@/hooks";
import { MenuPanel } from "./menu-panel";

// --- Types ---
interface LeaderboardEntry {
  username: string;
  value: number;
  rank: number;
}

export const Leaderboard: React.FC = () => {
  // Pull the leaderboard data and UI state from our store
  const leaderboard = useWorld((state) => state.leaderboard);
  const menuPanelOpened = useWorld((state) => state.menuPanelOpened);
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);

  const isVisible = menuPanelOpened === "leaderboard";

  return (
    <MenuPanel
      title={
        <div className="flex items-center gap-2">
          <PiRankingLight className="text-2xl text-yellow-400" />
          <span>Leaderboard</span>
        </div>
      }
      description="Every picture you take earns you a spot on the wall of fame!"
      onClose={() => setMenuPanelOpened(null)}
      visible={isVisible}
    >
      <div className="flex min-h-50 w-full flex-col">
        {/* Loading State: If no data exists and we haven't loaded yet */}
        {!leaderboard && (
          <div className="flex flex-1 items-center justify-center">
            <CgSpinner className="animate-spin text-4xl text-white/30" />
          </div>
        )}

        {/* Empty State: If leaderboard is an empty array */}
        {leaderboard && leaderboard.length === 0 && (
          <div className="py-10 text-center text-white/40 italic">
            No photos taken yet. Be the first!
          </div>
        )}

        {/* List Entries */}
        {leaderboard?.map((entry: LeaderboardEntry) => (
          <div
            key={`${entry.username}-${entry.rank}`}
            className="group flex items-center justify-between gap-4 border-b border-white/5 p-4 transition-colors hover:bg-white/5"
          >
            <div className="flex items-center gap-4">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${
                  entry.rank === 1
                    ? "bg-yellow-500 text-black"
                    : entry.rank === 2
                      ? "bg-slate-300 text-black"
                      : entry.rank === 3
                        ? "bg-amber-600 text-white"
                        : "border border-white/10 text-white/50"
                } `}
              >
                {entry.rank}
              </span>
              <span className="text-lg font-medium text-white transition-colors group-hover:text-yellow-200">
                {entry.username}
              </span>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-xl font-black text-white">{entry.value}</span>
              <span className="text-[10px] font-bold tracking-widest text-white/30 uppercase">
                Photos
              </span>
            </div>
          </div>
        ))}
      </div>
    </MenuPanel>
  );
};
