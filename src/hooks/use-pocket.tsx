import { PocketIndexed, type PBData } from "@/utils";
import { useMemo, useState } from "react";

export function usePocket(collectionName: string) {
  const pb = useMemo(() => new PocketIndexed(collectionName), [collectionName]);
  const [list, setList] = useState<PBData[]>([]);

  const refresh = async () => {
    const data = await pb.getFullList();
    setList(data);
  };

  // Helper to turn that stored Blob into a usable URL
  const getImageUrl = (photo: File | Blob | null) => {
    if (!photo) return "";
    return URL.createObjectURL(photo);
  };

  return { list, refresh, getImageUrl, pb };
}
