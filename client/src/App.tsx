import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import "@fontsource/inter";
import { LegoScene } from "./components/LegoScene";
import { LegoUI } from "./components/LegoUI";

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{
          position: [15, 15, 15],
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance"
        }}
      >
        <Suspense fallback={null}>
          <LegoScene />
        </Suspense>
      </Canvas>
      
      {/* UI Overlay */}
      <LegoUI />
    </div>
  );
}

export default App;
