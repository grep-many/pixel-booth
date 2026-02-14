import { useWorld } from "@/hooks";
import { Sky } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { SimpleCharacter } from "@react-three/viverse";
import React, { useRef, useMemo } from "react";
import * as THREE from "three";
import { InfiniteWorld } from "@/components";

export const Experience = () => {
  // SELECTORS: Only re-render if these specific values change
  const avatar = useWorld((state) => state.avatar);
  const computeCharacterCell = useWorld((state) => state.computeCharacterCell);

  const characterRef = useRef<THREE.Object3D>(null);

  useFrame((state) => {
    if (!characterRef.current) return;

    // Throttling the grid calculation to every 5th frame
    // to keep the main thread free for input/Shift key processing
    if (state.clock.elapsedTime % 0.1 < 0.02) {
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
      <Sky />
      <directionalLight intensity={1.2} position={[5, 10, 10]} castShadow />
      <ambientLight intensity={1} />

      <React.Suspense fallback={null}>
        <SimpleCharacter
          key={avatar.id}
          ref={characterRef}
          model={modelConfig}
        />
      </React.Suspense>

      <InfiniteWorld />
    </>
  );
};
