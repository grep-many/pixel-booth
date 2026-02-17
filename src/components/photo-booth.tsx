import { CameraControls, Gltf, shaderMaterial } from "@react-three/drei";
import { extend, useFrame, type ThreeElement } from "@react-three/fiber";
import {
  CharacterModelBone,
  mixamoBoneMap, // Provided by Viverse SDK
  SimpleCharacter,
} from "@react-three/viverse";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { useWorld } from "@/hooks"; // Adjust path to your hook

// --- TypeScript Definitions ---
declare module "@react-three/fiber" {
  interface ThreeElements {
    gradientBackgroundMaterial: ThreeElement<typeof GradientBackgroundMaterial>;
  }
}

export const PhotoBooth: React.FC<{ visible?: boolean }> = ({ visible = false }) => {
  const avatar = useWorld((state) => state.avatar);
  const pose = useWorld((state) => state.pose);
  const item = useWorld((state) => state.item);
  const theme = useWorld((state) => state.theme);
  const setGl = useWorld((state) => state.setGl);

  const controls = useRef<CameraControls>(null!);

  useFrame((state) => {
    if (visible && state.gl) setGl(state.gl);
  });

  useEffect(() => {
    if (visible && controls.current) {
      /**
       * setLookAt(posX, posY, posZ, targetX, targetY, targetZ, transition)
       * This frames the character from the chest up at a slight distance.
       */
      controls.current.setLookAt(
        0,
        1.2,
        3.0, // Camera Position (closer for better detail)
        0,
        1.1,
        0, // Target Look-at (Center of the character)
        true, // Smooth transition
      );
    }
  }, [visible, avatar?.vrmUrl]);

  if (!visible) return null;

  return (
    <group>
      <CameraControls
        ref={controls}
        makeDefault
        // --- VIEW CONSTRAINTS ---
        minDistance={1.5} // Prevent zooming inside the character
        maxDistance={6} // Prevent zooming too far out
        minPolarAngle={0.5} // Prevent looking directly from the top
        maxPolarAngle={Math.PI / 1.8} // Prevent looking from below the floor
        azimuthRotateSpeed={0.5} // Slower, smoother rotation
        polarRotateSpeed={0.5}
      />

      <mesh>
        <sphereGeometry args={[42, 32, 32]} />
        <gradientBackgroundMaterial
          from={new THREE.Color(theme.from)}
          to={new THREE.Color(theme.to)}
          side={THREE.BackSide}
        />
      </mesh>

      <ambientLight intensity={1.5} />
      <directionalLight intensity={2} position={[3, 5, 5]} />

      <Suspense fallback={null}>
        <SimpleCharacter
          key={`${avatar?.vrmUrl}-${pose?.url}`}
          physics={false}
          cameraBehavior={false}
          model={avatar ? { type: "vrm", url: avatar?.vrmUrl } : undefined}
          animation={{
            idle: {
              type: "gltf",
              url: pose?.url,
              boneMap: mixamoBoneMap,
            },
          }}
          
          movement={{ walk: false, run: false ,jump:false}}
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
    </group>
  );
};

// --- Custom Shader Material ---
const GradientBackgroundMaterial = shaderMaterial(
  { from: new THREE.Color("white"), to: new THREE.Color("black") },
  /* vertex shader */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,
  /* fragment shader */ `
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
