import type { AvatarItem } from "@/hooks";

export const AVATAR_LIST: Pick<AvatarItem, "id" | "vrmUrl" | "headIconUrl">[] = [
  {
    headIconUrl:
      "https://avatar.viverse.com/api/meetingareaselector/v2/newgenavatar/avatars/9b3c01539a04bd7b11dedeb686c0b6af2a110de2d833e263b783514a1881311d7d23/files?filetype=headicon",
    id: 162432,
    vrmUrl:
      "https://avatar.viverse.com/api/meetingareaselector/v2/newgenavatar/avatars/9b3c01539a04bd7b11dedeb686c0b6af2a110de2d833e263b783514a1881311d7d23/files?filetype=model&lod=original",
  },
  {
    headIconUrl:
      "https://avatar.viverse.com/api/meetingareaselector/v2/newgenavatar/avatars/d77c515d7223fef4135d092b8421c7f2f9b6ed1ec932688e9aba51fa85af1340e370/files?filetype=headicon",
    id: 162431,
    vrmUrl:
      "https://avatar.viverse.com/api/meetingareaselector/v2/newgenavatar/avatars/d77c515d7223fef4135d092b8421c7f2f9b6ed1ec932688e9aba51fa85af1340e370/files?filetype=model&lod=basic",
  },
  {
    headIconUrl:
      "https://avatar.viverse.com/api/meetingareaselector/v2/newgenavatar/avatars/7794b8b1e77831d9bdc79df989c39a60a1dbd15170a4c0e5356af59536e55680b1ae/files?filetype=headicon",
    id: 172141,
    vrmUrl:
      "https://avatar.viverse.com/api/meetingareaselector/v2/newgenavatar/avatars/7794b8b1e77831d9bdc79df989c39a60a1dbd15170a4c0e5356af59536e55680b1ae/files?filetype=model&lod=original",
  },
] as const;
