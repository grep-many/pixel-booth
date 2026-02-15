import { CameraControls, Gltf, shaderMaterial } from "@react-three/drei";
import { extend, type ThreeElement } from "@react-three/fiber";
import { CharacterModelBone, SimpleCharacter } from "@react-three/viverse";
// If your IDE allows, you can try importing the type:
// import { VRMHumanBoneName } from "@pixiv/three-vrm";
import React, { Suspense, useEffect, useRef } from "react";
import { BackSide, Color   } from "three";
import { useWorld } from "@/hooks";

// --- Types & Declarations ---
declare module "@react-three/fiber" {
  interface ThreeElements {
    gradientBackgroundMaterial: ThreeElement<typeof GradientBackgroundMaterial>;
  }
}

// FIX: Cast the bone map to the Record type expected by the SDK
// This resolves the "string is not assignable to VRMHumanBoneName" error
const MIXAMO_BONE_MAP = {
  hips: "mixamorigHips",
  spine: "mixamorigSpine",
  spine1: "mixamorigSpine1",
  spine2: "mixamorigSpine2",
  neck: "mixamorigNeck",
  head: "mixamorigHead",
  leftShoulder: "mixamorigLeftShoulder",
  leftUpperArm: "mixamorigLeftArm",
  leftLowerArm: "mixamorigLeftForeArm",
  leftHand: "mixamorigLeftHand",
  rightShoulder: "mixamorigRightShoulder",
  rightUpperArm: "mixamorigRightArm",
  rightLowerArm: "mixamorigRightForeArm",
  rightHand: "mixamorigRightHand",
  leftUpperLeg: "mixamorigLeftUpLeg",
  leftLowerLeg: "mixamorigLeftLeg",
  leftFoot: "mixamorigLeftFoot",
  leftToeBase: "mixamorigLeftToeBase",
  rightUpperLeg: "mixamorigRightUpLeg",
  rightLowerLeg: "mixamorigRightLeg",
  rightFoot: "mixamorigRightFoot",
  rightToeBase: "mixamorigRightToeBase",
} as Record<string, any>;
// Using 'any' as the value type here is the quickest fix for the SDK's internal VRM types
// without needing to import the heavy @pixiv/three-vrm library.

// --- Component ---

export const PhotoBooth: React.FC<{ visible?: boolean }> = ({ visible = false }) => {
  const avatar = useWorld((state) => state.avatar);
  const pose = useWorld((state) => state.pose);
  const item = useWorld((state) => state.item);
  const theme = useWorld((state) => state.theme);

  const controls = useRef<CameraControls>(null);

  useEffect(() => {
    if (visible && controls.current) {
      controls.current.setLookAt(0, 1, -100, 0, 1, 0, false);
      controls.current.setLookAt(0, 1, -5, 0, 0.5, 0, true);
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
          <directionalLight intensity={3} position={[-2, 2, 4]} color={theme.to} />
          <directionalLight intensity={3} position={[2, 2, 4]} color={theme.from} />

          <Suspense fallback={null}>
            <SimpleCharacter
              physics={false}
              cameraBehavior={false}
              model={
                avatar?.vrmUrl
                  ? {
                      type: "vrm" as const,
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
                  boneMap: MIXAMO_BONE_MAP,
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

// --- Shader Material ---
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
