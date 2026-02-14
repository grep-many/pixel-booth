import { useEffect, useMemo, useState, useCallback } from "react";
import { PocketIndexed, type PBData } from "@/utils";

export function usePocket(collectionName: string) {
  // Memoize the class instance
  const pb = useMemo(() => new PocketIndexed(collectionName), [collectionName]);
  const [list, setList] = useState<PBData[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await pb.getFullList();
      setList(data);
    } finally {
      setLoading(false);
    }
  }, [pb]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const getImageUrl = (photo: File | Blob | null) => {
    if (!photo) return "";
    return URL.createObjectURL(photo);
  };

  return { list, refresh, getImageUrl, pb, loading };
}
