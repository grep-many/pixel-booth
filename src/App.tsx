import { Canvas } from "@react-three/fiber";
import { Viverse } from "@react-three/viverse";
import { Experience, UI } from "./components";

const App = () => {
  return (
    <Viverse>
      <UI />
      <Canvas>
        <Experience />
      </Canvas>
    </Viverse>
  );
};

export default App;
