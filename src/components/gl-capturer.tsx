// Put this in a new file or at the bottom of your Experience.tsx
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { useWorld } from "@/hooks";

export const GLCapturer = () => {
  const gl = useThree((state) => state.gl);
  const setGl = useWorld((state) => state.setGl);

  useEffect(() => {
    if (gl) {
      setGl(gl);
    }
  }, [gl, setGl]);

  return null; // This component doesn't render anything
};
