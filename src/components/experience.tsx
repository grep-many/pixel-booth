import { useRef, useMemo, useEffect, Suspense } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { SimpleCharacter } from "@react-three/viverse";
import * as THREE from "three";
import { useWorld } from "@/hooks";
import { InfiniteWorld, PhotoBooth } from "@/components";

const LIGHT_OFFSET = new THREE.Vector3(2, 5, 2);
const dummyVec = new THREE.Vector3();

export const Experience = () => {
  // World State
  const avatar = useWorld((state) => state.avatar);
  const computeCharacterCell = useWorld((state) => state.computeCharacterCell);
  const characterPosition = useWorld((state) => state.characterPosition);
  const setGl = useWorld((state) => state.setGl);
  const mode = useWorld((state) => state.mode);
  const theme = useWorld((state) => state.theme);
  const avatarVrmUrl = avatar?.vrmUrl;

  // Scene & Refs
  const { gl, scene } = useThree();
  const characterRef = useRef<THREE.Group>(null);
  const directionalLight = useRef<THREE.DirectionalLight>(null);

  // sync GL with store for screenshots
  useEffect(() => {
    if (gl) setGl(gl);
  }, [gl, setGl]);

  // Setup Light Target: Required for the light to follow the character
  useEffect(() => {
    const light = directionalLight.current;
    if (light) {
      scene.add(light.target);
    }
    return () => {
      if (light) scene.remove(light.target);
    };
  }, [scene]);

  useFrame(() => {
    if (characterRef.current && directionalLight.current) {
      // 1. Update character cell for infinite world generation
      computeCharacterCell(characterRef.current.position);

      // 2. Shadows follow character logic
      const charPos = characterRef.current.position;

      // Move the target to the character's feet/center
      directionalLight.current.target.position.set(charPos.x, charPos.y, charPos.z);

      // Move the light source relative to the character (maintaining offset)
      dummyVec.copy(charPos).add(LIGHT_OFFSET);
      directionalLight.current.position.copy(dummyVec);
    }
  });

  const modelConfig = useMemo(() => {
    if (!avatarVrmUrl) return undefined;
    return {
      type: "vrm" as const,
      url: avatarVrmUrl,
      castShadow: true,
      receiveShadow: true,
    };
  }, [avatarVrmUrl]);

  return (
    <>
      {/* Environment & Atmosphere */}
      <fog attach="fog" args={[theme.to, 16, 22]} />
      <color attach="background" args={[theme.to]} />
      <ambientLight intensity={0.8} />

      <directionalLight
        ref={directionalLight}
        intensity={2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0001}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      <pointLight position={[10, 10, 10]} color={theme.from} intensity={1.5} />

      {/* Character Controller */}
      <Suspense fallback={null}>
        {mode === "explore" && modelConfig && (
          <SimpleCharacter
            key={avatar.id}
            ref={characterRef}
            position={characterPosition}
            model={modelConfig}
          />
        )}
      </Suspense>

      <InfiniteWorld visible={mode === "explore"} />
      <PhotoBooth visible={mode === "photo"} />
    </>
  );
};
