import { AVATAR_LIST } from "@/constants";
import { useWorld } from "@/hooks";
import { useViverseAvatarList } from "@react-three/viverse";

export const AvatarPicker = () => {
  const avatarList = useViverseAvatarList() || AVATAR_LIST;

  const setAvatar = useWorld((state) => state.setAvatar);

  return avatarList?.map((avatar) => (
    <div key={avatar.id} className="m-1 h-16 w-16 cursor-pointer" onClick={() => setAvatar(avatar)}>
      <img src={avatar.headIconUrl} className="h-full w-full object-contain" />
    </div>
  ));
};
