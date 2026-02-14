import { Gltf, useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import { useWorld } from "@/hooks";
import * as THREE from "three";
import { type PBData } from "@/utils";
import { EmptyPoseWEBP, LoadingWEBP, RoomGLB, RoomPicturesGLB } from "@/assets";

// Define the structure of your GLTF nodes
type GLTFResult = ReturnType<typeof useGLTF> & {
  nodes: {
    [key: string]: THREE.Mesh; // Tells TS that any node name indexed will be a Mesh
  };
  materials: {
    [key: string]: THREE.Material;
  };
};

interface Props {
  x: number;
  y: number;
  // Use a more specific spread type for group props
  [key: string]: any;
}

export const Room = ({ x, y, ...props }: Props) => {
  // Cast useGLTF to our specific GLTFResult type
  const { nodes } = useGLTF(RoomPicturesGLB) as GLTFResult;

  const photos = useWorld((state) => state.photos);

  const framePhotos = useMemo(() => {
    const key = `${x},${y}`;
    const roomPhotos = photos[key] || [];

    // Explicitly type the accumulator to allow string indexing
    const urls: Record<string, PBData> = {};

    roomPhotos.forEach((photo) => {
      urls[photo.frame] = photo;
    });
    return urls;
  }, [photos, x, y]);

  // Helper to render picture meshes to keep code DRY and reduce errors
  const renderPicture = (id: string, rotation: [number, number, number]) => {
    const node = nodes[`Picture_${id}`];
    if (!node) return null;

    return (
      <mesh
        geometry={node.geometry}
        material={node.material}
        position={[0, 2.676, 0]}
        rotation={rotation}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          {/* Use the blob/URL logic from PBData */}
          <PhotoMaterial photoData={framePhotos[id]} />
        </Suspense>
      </mesh>
    );
  };

  return (
    <group {...props} dispose={null}>
      <Gltf src={RoomGLB} receiveShadow />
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
};

const PhotoMaterialLoading = () => {
  const texture = useTexture(LoadingWEBP);
  return <meshStandardMaterial color="white" map={texture} />;
};

interface PhotoMaterialProps {
  photoData?: PBData;
}

const PhotoMaterial = ({ photoData }: PhotoMaterialProps) => {
  // If your PBData stores the blob, you need to create an ObjectURL
  const url = useMemo(() => {
    if (photoData?.photo instanceof Blob) {
      return URL.createObjectURL(photoData.photo);
    }
    return EmptyPoseWEBP;
  }, [photoData]);

  const texture = useTexture(url);

  return <meshStandardMaterial map={texture} color={"white"} />;
};

useGLTF.preload(RoomGLB);
useGLTF.preload(RoomPicturesGLB);
useTexture.preload(EmptyPoseWEBP);
useTexture.preload(LoadingWEBP);
