import { Canvas } from "@react-three/fiber";
import { Viverse } from "@react-three/viverse";
import { Experience, GLCapturer, UI } from "./components";
import { useWorld } from "./hooks";
import React from "react";

const App = () => {
  const loadPhotos = useWorld((state) => state.loadPhotos);

  React.useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  return (
    <Viverse>
      <UI />
      <Canvas camera={{ position: [3, 3, 3], fov: 30 }} gl={{ preserveDrawingBuffer: true }}>
        <GLCapturer />
        <Experience />
      </Canvas>
    </Viverse>
  );
};

export default App;
