import { Gltf, useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useState, useEffect, useMemo, memo } from "react";
import { useWorld } from "@/hooks";
import * as THREE from "three";
import { EmptyPoseWEBP, LoadingWEBP, RoomGLB, RoomPicturesGLB } from "@/assets";
import type { PBData } from "@/utils";
import type { ThreeElements } from "@react-three/fiber";

type RoomProps = ThreeElements["group"] & { x: number; y: number };
type GLTFResult = ReturnType<typeof useGLTF> & { nodes: Record<string, THREE.Mesh> };

export const Room = memo(({ x, y, ...props }: RoomProps) => {
  const { nodes } = useGLTF(RoomPicturesGLB) as GLTFResult;

  // Actions and state from our store
  const setHoveredFrame = useWorld((state) => state.setHoveredFrame);
  const selectedFrameId = useWorld((state) => state.hoveredFrame);
  const photos = useWorld((state) => state.photos[`${x},${y}`]);

  const framePhotos = useMemo(() => {
    const mapping: Record<string, PBData> = {};
    if (photos) {
      photos.forEach((photo) => {
        const frameKey = !photo.frame || photo.frame === "default" ? "01" : photo.frame;
        mapping[frameKey] = photo;
      });
    }
    return mapping;
  }, [photos]);

  const renderPicture = (id: string, rotation: [number, number, number]) => {
    const node = nodes[`Picture_${id}`];
    if (!node) return null;

    // Check if THIS specific frame is the one selected in the global store
    const isSelected = selectedFrameId === id;

    return (
      <mesh
        geometry={node.geometry}
        position={[0, 2.676, 0]}
        rotation={rotation}
        // Change from hover to CLICK selection
        onClick={(e) => {
          e.stopPropagation();
          setHoveredFrame(id);
          console.log(`Selected frame: ${id} in room [${x}, ${y}]`);
        }}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial
            photo={framePhotos[id]?.photo}
            photoId={framePhotos[id]?.id}
            isSelected={isSelected}
          />
        </Suspense>
      </mesh>
    );
  };

  return (
    <group {...props} dispose={null}>
      <Gltf src={RoomGLB} receiveShadow />
      {/* Note: If you want to be able to deselect by clicking the floor, 
          you could add an onClick to the Gltf or a background plane 
      */}
      {renderPicture("01", [-Math.PI / 2, 0, 0])}
      {renderPicture("02", [-Math.PI / 2, 0, Math.PI / 2])}
      {renderPicture("03", [-Math.PI / 2, 0, Math.PI / 2])}
      {renderPicture("04", [-Math.PI / 2, 0, Math.PI / 2])}
      {renderPicture("05", [-Math.PI / 2, 0, Math.PI / 2])}
      {renderPicture("06", [-Math.PI / 2, 0, 0])}
      {renderPicture("07", [-Math.PI / 2, 0, 0])}
      {renderPicture("08", [-Math.PI / 2, 0, 0])}
    </group>
  );
});

const PhotoMaterial = memo(
  ({
    photo,
    photoId,
    isSelected,
  }: {
    photo?: PBData["photo"];
    photoId?: PBData["id"];
    isSelected: boolean;
  }) => {
    const [texture, setTexture] = useState<THREE.Texture | null>(null);

    useEffect(() => {
      let url = EmptyPoseWEBP;
      let isBlob = false;

      if (photo instanceof Blob) {
        url = URL.createObjectURL(photo);
        isBlob = true;
      }

      const loader = new THREE.TextureLoader();
      loader.load(url, (tex) => {
        tex.flipY = false;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(-1, -1);
        tex.offset.set(1, 1);
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      });

      return () => {
        if (isBlob) URL.revokeObjectURL(url);
      };
    }, [photoId, photo]);

    return (
      <meshStandardMaterial
        map={texture}
        side={THREE.DoubleSide}
        transparent
        // Visual feedback: Brighten the frame if it is selected
        emissive={isSelected ? new THREE.Color("#ffffff") : new THREE.Color("#000000")}
        emissiveIntensity={isSelected ? 0.5 : 0}
        toneMapped={false}
      />
    );
  },
);

const PhotoMaterialLoading = () => {
  const texture = useTexture(LoadingWEBP);

  const preparedTexture = useMemo(() => {
    if (!texture) return null;
    const tex = texture.clone();
    tex.flipY = false;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(-1, -1);
    tex.offset.set(1, 1);
    tex.needsUpdate = true;
    return tex;
  }, [texture]);

  useEffect(() => {
    return () => {
      preparedTexture?.dispose();
    };
  }, [preparedTexture]);

  return <meshStandardMaterial map={preparedTexture} transparent color="white" />;
};

useGLTF.preload(RoomGLB);
useGLTF.preload(RoomPicturesGLB);
useTexture.preload(EmptyPoseWEBP);
useTexture.preload(LoadingWEBP);
