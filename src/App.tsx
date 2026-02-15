import { Canvas } from "@react-three/fiber";
import { Viverse } from "@react-three/viverse";
import { Experience, GLCapturer, UI } from "./components";
import { useWorld } from "./hooks";
import React from "react";
import { VITE_VIVERSE_APP_ID } from "./constants";

const App = () => {
  const loadPhotos = useWorld((state) => state.loadPhotos);

  React.useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  return (
    <Viverse clientId={VITE_VIVERSE_APP_ID || undefined}>
      <UI />
      <Canvas
        gl={{ preserveDrawingBuffer: true }} // THIS IS REQUIRED FOR SCREENSHOTS
        shadows
        camera={{ position: [0, 2, 5] }}
      >
        <GLCapturer />
        <color attach={"background"} args={["#151118"]} />
        <fog attach={"fog"} color={"#151118"} near={16} far={22} args={["#151118"]} />
        <Experience />
      </Canvas>
    </Viverse>
  );
};

export default App;
