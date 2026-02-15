import { shaderMaterial, useGLTF } from "@react-three/drei";
import { extend, useFrame, type ThreeElement, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { BvhPhysicsSensor } from "@react-three/viverse";
import React, { useCallback, useEffect, useRef } from "react";
import { AdditiveBlending, Color, DoubleSide, Mesh, ShaderMaterial } from "three";
import { useWorld } from "@/hooks";
import { RoomCollidersGLB } from "@/assets";

// --- Types ---

type GLTFResult = ReturnType<typeof useGLTF> & {
  nodes: {
    [key: string]: Mesh;
  };
};

interface FrameColliderMaterialUniforms extends ShaderMaterial {
  color: Color;
  hoverColorFrom: Color;
  hoverColorTo: Color;
  hovered: number;
  hoveredChangedAt: number;
  opacity: number;
  lifetime: number;
  uTime: number;
}

// FIX: Improved Global Declaration to merge with ThreeElements
declare module "@react-three/fiber" {
  interface ThreeElements {
    frameColliderMaterial: ThreeElement<typeof FrameColliderMaterial>;
  }
}

// --- Shader Material --- (Keep your shader code exactly as it was)
const FrameColliderMaterial = shaderMaterial(
  {
    color: new Color("white"),
    hoverColorFrom: new Color("blue"),
    hoverColorTo: new Color("yellow"),
    hovered: 0,
    hoveredChangedAt: 0,
    opacity: 1.0,
    lifetime: 0,
    uTime: 0,
  },
  /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,
  /* glsl */ `
  varying vec2 vUv;
  uniform vec3 color;
  uniform vec3 hoverColorFrom;
  uniform vec3 hoverColorTo;
  uniform float hoveredChangedAt;
  uniform float hovered;
  uniform float opacity;
  uniform float uTime;
  uniform float lifetime;
  void main() {
      float transitionSpeed = 0.4;
      float alpha = opacity * smoothstep(0.0, transitionSpeed, lifetime);
      vec3 finalColor = color;
      float progression = smoothstep(0.0, transitionSpeed, uTime - hoveredChangedAt );
      float alphaMask = smoothstep(0.7, 1.0, vUv.y);
      float alphaMaskHovered = smoothstep(0.5, 1.0, vUv.y);

      vec2 centeredUv = (vUv * 2.0) - 1.0;
      centeredUv.x *= 1.8; 
      vec2 gridUv = centeredUv * 30.0; 
      
      vec2 grid = fract(gridUv);
      vec2 cellCenter = grid - 0.5;
      float dist = length(cellCenter);
      
      float dotSize = 0.35; 
      float dotsTexture = max(0.5, smoothstep(dotSize +0.01, dotSize - 0.01, dist));
      
      alpha *= mix(dotsTexture, 1.0, smoothstep(0.8, 1.0, vUv.y));
      vec3 hoverColor = mix(hoverColorTo, hoverColorFrom, alphaMaskHovered);

      if (hovered > 0.0) {
        finalColor = mix(color, hoverColor, progression);
        alpha *= mix(alphaMask, alphaMaskHovered, progression);
      } else {
        finalColor = mix(hoverColor, color, progression);
        alpha *= mix(alphaMaskHovered, alphaMask, progression);
      }
      gl_FragColor = vec4(finalColor, alpha);
  }
`,
);

extend({ FrameColliderMaterial });

// --- Components ---

interface FrameColliderProps {
  geometry: THREE.BufferGeometry;
  position: [number, number, number];
  frameId: string;
}

const FrameCollider: React.FC<FrameColliderProps> = ({ geometry, position, frameId }) => {
  const gridPosition = useWorld((state) => state.gridPosition);
  const hoveredFrame = useWorld((state) => state.hoveredFrame);
  const setHoveredFrame = useWorld((state) => state.setHoveredFrame);

  const materialRef = useRef<FrameColliderMaterialUniforms>(null!);
  const hovered = hoveredFrame === frameId;

  useEffect(() => {
    if (materialRef.current) materialRef.current.lifetime = 0;
  }, [gridPosition]);

  useFrame(({ clock }, delta) => {
    if (!materialRef.current) return;
    materialRef.current.uTime = clock.elapsedTime;
    materialRef.current.lifetime += delta;

    const targetHover = hovered ? 1 : 0;
    if (targetHover !== materialRef.current.hovered) {
      materialRef.current.hoveredChangedAt = clock.elapsedTime;
      materialRef.current.hovered = targetHover;
    }
  });

  const onIntersectedChanged = useCallback(
    (intersected: boolean) => {
      const currentHovered = useWorld.getState().hoveredFrame;
      if (intersected) {
        setHoveredFrame(frameId);
      } else if (currentHovered === frameId) {
        setHoveredFrame(null);
      }
    },
    [frameId, setHoveredFrame],
  );

  return (
    <group position={position}>
      <BvhPhysicsSensor onIntersectedChanged={onIntersectedChanged} isStatic={false}>
        <mesh geometry={geometry}>
          <frameColliderMaterial
            ref={materialRef}
            opacity={0.2}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            side={DoubleSide}
            hoverColorFrom={new Color("yellow")}
            hoverColorTo={new Color("#86e9ea")}
            toneMapped={false}
          />
        </mesh>
      </BvhPhysicsSensor>
    </group>
  );
};

// FIX: Use ThreeElements["group"] for proper property typing
export const FrameColliders: React.FC<ThreeElements["group"]> = (props) => {
  const { nodes } = useGLTF(RoomCollidersGLB) as GLTFResult;

  const frames = [
    { id: "01", pos: [-4.491, 0.981, 5.815] },
    { id: "02", pos: [-5.799, 0.981, -4.633] },
    { id: "03", pos: [-5.799, 0.981, 4.466] },
    { id: "04", pos: [5.984, 0.981, -4.633] },
    { id: "05", pos: [5.984, 0.981, 4.466] },
    { id: "06", pos: [-4.491, 0.981, -5.933] },
    { id: "07", pos: [4.45, 0.981, -5.933] },
    { id: "08", pos: [4.45, 0.981, 5.815] },
  ] as const;

  return (
    <group {...props} dispose={null}>
      {frames.map((frame) => (
        <FrameCollider
          key={frame.id}
          frameId={frame.id}
          geometry={nodes[`collider_${frame.id}`].geometry}
          position={frame.pos as [number, number, number]}
        />
      ))}
    </group>
  );
};

useGLTF.preload(RoomCollidersGLB);
