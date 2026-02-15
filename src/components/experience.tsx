import React, { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { SimpleCharacter } from "@react-three/viverse";
import * as THREE from "three";
import { useWorld } from "@/hooks";
import { InfiniteWorld } from "@/components";

export const Experience = () => {
  const avatar = useWorld((state) => state.avatar);
  const computeCharacterCell = useWorld((state) => state.computeCharacterCell);
  const setGl = useWorld((state) => state.setGl);

  const gl = useThree((state) => state.gl);
  const characterRef = useRef<THREE.Object3D>(null);

  useEffect(() => {
    if (gl) setGl(gl);
  }, [gl, setGl]);

  useFrame(() => {
    if (characterRef.current) {
      computeCharacterCell(characterRef.current.position);
    }
  });

  const modelConfig = useMemo(
    () => ({
      type: "vrm" as const,
      url: avatar.vrmUrl,
      castShadow: true,
      receiveShadow: true,
    }),
    [avatar.vrmUrl],
  );

  return (
    <>
      <directionalLight
        intensity={1.2}
        position={[5, 10, 10]}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <ambientLight intensity={0.8} />

      <React.Suspense fallback={null}>
        <SimpleCharacter key={avatar.id} ref={characterRef} model={modelConfig} />
      </React.Suspense>

      <InfiniteWorld />
    </>
  );
};
