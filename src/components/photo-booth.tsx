import { CameraControls, Gltf, shaderMaterial } from "@react-three/drei";
import { extend, type ThreeElement } from "@react-three/fiber";
import { CharacterModelBone, SimpleCharacter } from "@react-three/viverse";
import React, { Suspense, useEffect, useRef, useMemo } from "react";
import { BackSide, Color, Euler } from "three";
import { useWorld } from "@/hooks";
import { SupermanGLB } from "@/assets";

/**
 * CORRECTED BONE MAPPING
 * Key: The Bone name in your VRM (e.g., "Avatar_Hips")
 * Value: The Track name in your Pose GLB (e.g., "mixamorigHips")
 */
const getAvatarBoneMap = () => {
  const mixamoNames = [
    "Hips",
    "Spine",
    "Spine1",
    "Spine2",
    "Neck",
    "Head",
    "LeftShoulder",
    "LeftArm",
    "LeftForeArm",
    "LeftHand",
    "RightShoulder",
    "RightArm",
    "RightForeArm",
    "RightHand",
    "LeftUpLeg",
    "LeftLeg",
    "LeftFoot",
    "LeftToeBase",
    "RightUpLeg",
    "RightLeg",
    "RightFoot",
    "RightToeBase",
    "LeftHandThumb1",
    "LeftHandThumb2",
    "LeftHandThumb3",
    "LeftHandIndex1",
    "LeftHandIndex2",
    "LeftHandIndex3",
    "LeftHandMiddle1",
    "LeftHandMiddle2",
    "LeftHandMiddle3",
    "LeftHandRing1",
    "LeftHandRing2",
    "LeftHandRing3",
    "LeftHandPinky1",
    "LeftHandPinky2",
    "LeftHandPinky3",
    "RightHandThumb1",
    "RightHandThumb2",
    "RightHandThumb3",
    "RightHandIndex1",
    "RightHandIndex2",
    "RightHandIndex3",
    "RightHandMiddle1",
    "RightHandMiddle2",
    "RightHandMiddle3",
    "RightHandRing1",
    "RightHandRing2",
    "RightHandRing3",
    "RightHandPinky1",
    "RightHandPinky2",
    "RightHandPinky3",
  ];

  const map: Record<string, string> = {};
  mixamoNames.forEach((name) => {
    // Viverse SimpleCharacter boneMap: { [TargetBone]: [SourceTrack] }
    map[`Avatar_${name}`] = `mixamorig${name}`;
  });
  return map;
};
// --- Interfaces ---

interface PhotoBoothProps {
  visible?: boolean;
}

interface ItemState {
  model: string;
  bone: string;
  scale: number | [number, number, number];
  position: [number, number, number];
  rotation?: [number, number, number] | Euler;
}

// --- Component ---

export const PhotoBooth: React.FC<PhotoBoothProps> = ({ visible = false }) => {
  const avatar = useWorld((state) => state.avatar);
  const pose = useWorld((state) => state.pose);
  const item = useWorld((state) => state.item) as ItemState | null;
  const theme = useWorld((state) => state.theme);

  const controls = useRef<CameraControls>(null);

  // Generate bone map once
  const customBoneMap = useMemo(() => getAvatarBoneMap(), []);

  useEffect(() => {
    if (visible && controls.current) {
      // Look at the character's upper body/head area
      controls.current.setLookAt(0, 1, 5, 0, 1, 0, true);
    }
  }, [visible]);

  return (
    <group visible={visible}>
      {visible && (
        <>
          <CameraControls ref={controls} maxDistance={5} minDistance={1} makeDefault />

          <mesh>
            <sphereGeometry args={[42, 16, 16]} />
            <gradientBackgroundMaterial
              from={new Color(theme.from)}
              to={new Color(theme.to)}
              side={BackSide}
            />
          </mesh>

          <directionalLight intensity={2} position={[3, 2, -3]} />
          <directionalLight intensity={3} position={[-2, 2, 4]} color={new Color(theme.to)} />
          <directionalLight intensity={3} position={[2, 2, 4]} color={new Color(theme.from)} />

          <Suspense fallback={null}>
            <SimpleCharacter
              physics={false}
              cameraBehavior={false}
              model={
                avatar?.vrmUrl
                  ? {
                      type: "vrm",
                      url: avatar.vrmUrl,
                      castShadow: true,
                      receiveShadow: true,
                    }
                  : undefined
              }
              animation={{
                idle: {
                  type: "gltf",
                  url: pose.url,
                  boneMap: customBoneMap, // Use the retargeted map
                },
              }}
              movement={{
                walk: false,
                run: false,
              }}
            >
              {item && (
                <CharacterModelBone bone={item.bone}>
                  <Gltf
                    src={item.model}
                    scale={item.scale}
                    position={item.position}
                    rotation={item.rotation}
                  />
                </CharacterModelBone>
              )}
            </SimpleCharacter>
          </Suspense>
        </>
      )}
    </group>
  );
};

// --- Shader Material & Types ---

const GradientBackgroundMaterial = shaderMaterial(
  {
    from: new Color("white"),
    to: new Color("black"),
  },
  /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,
  /* glsl */ `
  uniform vec3 from;
  uniform vec3 to;
  varying vec2 vUv;
  void main() {
    vec3 color = mix(from, to, smoothstep(0.4, 0.6, vUv.y));
    gl_FragColor = vec4(color, 1.0);
  }
`,
);

extend({ GradientBackgroundMaterial });

// Add the custom material to the JSX Namespace for TS support
declare module "@react-three/fiber" {
  interface ThreeElements {
    gradientBackgroundMaterial: ThreeElement<typeof GradientBackgroundMaterial>;
  }
}
