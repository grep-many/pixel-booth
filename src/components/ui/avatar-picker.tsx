import { useWorld } from "@/hooks";
import { useViverseAvatarList } from "@react-three/viverse";

export const AvatarPicker = () => {
  const avatarList = useViverseAvatarList();

  const {  setAvatar } = useWorld();

  return avatarList?.map((avatar) => (
    <div key={avatar.id} className="m-1 h-16 w-16" onClick={() => setAvatar(avatar)}>
      <img src={avatar.headIconUrl} className="h-full w-full object-contain" />
    </div>
  ));
};
