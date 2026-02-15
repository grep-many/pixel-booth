import { GRID_CELL_SIZE, HALF_GRID_CELL_SIZE } from "@/constants";
import { useWorld } from "@/hooks";
import { Text } from "@react-three/drei";
import { BvhPhysicsBody } from "@react-three/viverse";
import React from "react";
import { Room } from "@/components";

interface Props {
  groupProps?: React.ComponentProps<"group">;
}

export const InfiniteWorld = ({ groupProps }: Props) => {
  // Use selectors to only re-render if these specific values change
  const gridPosition = useWorld((state) => state.gridPosition);
  const gridSize = useWorld((state) => state.gridSize);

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
                <Room x={roomX} y={roomY} />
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
