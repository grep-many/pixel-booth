import { useWorld } from "@/hooks";
import { MenuPanel } from "./menu-panel";

export function Help() {
  const helpOpen = useWorld((state) => state.menuPanelOpened) === "help";
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);

  return (
    <div className="fixed bottom-4 left-4 z-10 flex gap-4">
      <MenuPanel
        title={<>Welcome to Wawa Photo Booth World!</>}
        description="Discover what you can do here."
        visible={helpOpen}
        onClose={() => setMenuPanelOpened(null)}
      >
        <p className="p-4 leading-relaxed">
          Wawa Photo Booth World is an infinite photobooth experience where you can take pictures of
          your avatar and discover amazing photos taken by other users.
          <br />
          The more you take pictures, the higher you climb in the leaderboard!
          <br />
          <br />
          When walking around, you can press <b>E</b> when going next to a photo frame to open the
          photo booth.
          <br />
          <br />
          You can customize your avatar's <b>pose</b>, <b>item</b> and <b>theme</b> using the
          buttons at the bottom left.
        </p>
      </MenuPanel>
    </div>
  );
}
