import { GRID_CELL_SIZE, HALF_GRID_CELL_SIZE } from "@/constants";
import { useWorld } from "@/hooks";
import { Text } from "@react-three/drei";
import { BvhPhysicsBody, PrototypeBox } from "@react-three/viverse";
import type React from "react";

interface Props {
  groupProps?: React.ComponentProps<"group">;
}

export const InfiniteWorld = ({ groupProps }: Props) => {
  const { gridPosition, gridSize } = useWorld();

  return (
    <group
      {...groupProps}
      position-x={(-gridSize.x / 2) * GRID_CELL_SIZE + HALF_GRID_CELL_SIZE} // Center the grid
      position-y={-0.5}
      position-z={(-gridSize.y / 2) * GRID_CELL_SIZE + HALF_GRID_CELL_SIZE} // Center the grid
    >
      {Array.from({ length: gridSize.x }, (_, i) => i).map((x) =>
        Array.from({ length: gridSize.y }, (_, j) => j).map((y) => {
          const roomX = x + gridPosition.x - Math.floor(gridSize.x / 2);
          const roomY = y + gridPosition.y - Math.floor(gridSize.y / 2);
          return (
            <group
              key={`${x}-${y}`}
              position={[
                x * GRID_CELL_SIZE + gridPosition.x * GRID_CELL_SIZE,
                0,
                y * GRID_CELL_SIZE + gridPosition.y * GRID_CELL_SIZE,
              ]}
            >
              {/* {gridPosition.x === roomX && gridPosition.y === roomY && (
                  <FrameColliders />
              )} */}
              <BvhPhysicsBody kinematic>
                <PrototypeBox color={"#ffffff"} scale={[10, 0.5, 10]} position={[0, -0.26, 0]} />
              </BvhPhysicsBody>
              <Text
                fontSize={1}
                position-y={0.01}
                rotation-x={-Math.PI / 2}
                fontWeight={"bold"}
                textAlign="center"
                lineHeight={1}
                receiveShadow
              >
                ROOM{"\n"}[{roomX}, {roomY}]
                <meshStandardMaterial color="white" />
              </Text>
            </group>
          );
        }),
      )}
    </group>
  );
};
