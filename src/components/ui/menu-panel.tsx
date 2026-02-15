import React, { useEffect } from "react";
import { IoMdClose } from "react-icons/io";
import { twMerge } from "tailwind-merge";
import { useWorld } from "@/hooks";

// --- Types ---
interface MenuPanelProps {
  children: React.ReactNode;
  title: React.ReactNode;
  description?: string;
  visible: boolean;
  onClose: () => void;
  className?: string;
}

export const MenuPanel: React.FC<MenuPanelProps> = ({
  children,
  title,
  description,
  visible,
  onClose,
  className,
}) => {
  const mode = useWorld((state) => state.mode);

  // --- Escape Key Listener ---
  useEffect(() => {
    if (!visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, onClose]);

  return (
    <div
      className={twMerge(
        // Layout & Style
        "fixed left-1/2 max-h-[70dvh] w-[95%] max-w-2xl -translate-x-1/2 bg-linear-to-br from-zinc-800/80 to-zinc-950/90 backdrop-blur-xl",
        "z-50 flex flex-col rounded-3xl border border-white/10 text-white shadow-2xl",
        // Animation & Visibility
        "pointer-events-auto transition-all duration-500 ease-out",
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-10 scale-95 opacity-0",
        // Mode-based spacing
        mode === "photo" ? "bottom-44" : "bottom-28",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 p-6 select-none">
        <div className="flex flex-col">
          <h2 className="flex items-center gap-3 text-2xl font-black tracking-tight">{title}</h2>
          {description && <p className="mt-1 text-sm font-medium text-white/50">{description}</p>}
        </div>

        <button
          onClick={onClose}
          className="rounded-full bg-white/5 p-2 text-white/60 transition-all hover:bg-white/10 hover:text-white active:scale-90"
          aria-label="Close menu"
        >
          <IoMdClose size={28} />
        </button>
      </div>

      {/* Content Area */}
      <div className="custom-scrollbar flex-1 overflow-y-auto p-2">
        <div className="flex flex-col gap-1">{children}</div>
      </div>
    </div>
  );
};
