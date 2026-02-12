import { useWorld } from "@/hooks";
import { Sky } from "@react-three/drei";
import { BvhPhysicsBody, PrototypeBox, SimpleCharacter } from "@react-three/viverse";
import React from "react";

export const Experience = () => {
  const { avatar } = useWorld();
  return (
    <>
      <Sky />
      <directionalLight intensity={1.2} position={[5, 10, 10]} castShadow />
      <ambientLight intensity={1} />
      <React.Suspense>
        <SimpleCharacter
          model={{
            type: "vrm",
            url: avatar.vrmUrl,
            castShadow: true,
            receiveShadow: true,
          }}
        />
      </React.Suspense>
      <BvhPhysicsBody>
        <PrototypeBox color="#ffffff" scale={[10, 0.5, 10]} position={[0, -2, 0]} />
      </BvhPhysicsBody>
    </>
  );
};
