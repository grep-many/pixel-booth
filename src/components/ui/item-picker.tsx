import { GiPointyHat } from "react-icons/gi";
import { LiaTimesSolid } from "react-icons/lia";
import { useWorld } from "@/hooks";
import { items } from "@/constants";
import { MenuPanel } from "./menu-panel";

export function ItemPicker() {
  const itemPickerOpened = useWorld((state) => state.menuPanelOpened) === "item";
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);
  const currentItem = useWorld((state) => state.item);
  const setItem = useWorld((state) => state.setItem);

  return (
    <div className="fixed bottom-4 left-4 z-10 flex gap-4">
      <MenuPanel
        title={
          <>
            <GiPointyHat />
            Item Picker
          </>
        }
        description="Choose an item you want to wear in your photo."
        visible={itemPickerOpened}
        onClose={() => setMenuPanelOpened(null)}
      >
        <div className="grid grid-cols-3 gap-4 p-4">
          <div
            className={`flex cursor-pointer flex-col items-start gap-2 overflow-hidden rounded-2xl border border-zinc-300/30 bg-gray-500/50 p-2 transition-all duration-300 ${
              !currentItem ? "ring-2 ring-white" : "opacity-80 hover:opacity-100"
            }`}
            onClick={() => setItem(null)}
          >
            <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-zinc-800 object-cover">
              <LiaTimesSolid className="text-3xl" />
            </div>
            <p className="font-semibold">None</p>
          </div>
          {items?.map((item, idx) => (
            <div
              key={idx}
              className={`flex cursor-pointer flex-col items-start gap-2 overflow-hidden rounded-2xl border border-zinc-300/30 bg-gray-500/50 p-2 transition-all duration-300 ${
                currentItem?.model === item.model
                  ? "ring-2 ring-white"
                  : "opacity-80 hover:opacity-100"
              }`}
              onClick={() => setItem(item)}
            >
              <img src={item.thumbnail} className="aspect-square w-full rounded-2xl object-cover" />
              <div className="flex flex-col">
                <p className="font-semibold">{item.name}</p>
                <a
                  className="text-sm opacity-60 hover:underline"
                  target="_blank"
                  href={item.attributionLink}
                >
                  {item.attribution}
                </a>
              </div>
            </div>
          ))}
        </div>
      </MenuPanel>
    </div>
  );
}
