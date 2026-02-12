import { AvatarPicker } from "./avatar-picker";
import { useViverseLogin, useViverseProfile } from "@react-three/viverse";

// 1. Create a simplified shape that your UI actually needs
interface SimpleUser {
  name: string;
  avatarUrl: string | null;
  isAnonymous: boolean;
}

export const UI = () => {
  const profile = useViverseProfile();

  // 2. Map the complex SDK object OR your fallback into the simple shape
  const user: SimpleUser = profile
    ? {
        name: profile.name,
        avatarUrl: profile.activeAvatar?.headIconUrl ?? null,
        isAnonymous: false,
      }
    : {
        name: "Anonymous",
        avatarUrl: "https://picsum.photos/200",
        isAnonymous: true,
      };

  const login = useViverseLogin();

  return (
    <div className="absolute bottom-3 left-3 z-1000 grid gap-3">
      {user.isAnonymous && (
        <button className="m-2" onClick={() => login()}>
          Login
        </button>
      )}
      <AvatarPicker />
    </div>
  );
};
