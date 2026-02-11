import { Canvas } from "@react-three/fiber";
import { Viverse } from "@react-three/viverse";
import { Experience, UI } from "./components";

const App = () => {
  return (
      // <Viverse clientId={import.meta.env.VITE_VIVERSE_APP_ID}>
    <Viverse>
      <UI />
      <Canvas>
        <Experience />
      </Canvas>
    </Viverse>
  );
};

export default App;
