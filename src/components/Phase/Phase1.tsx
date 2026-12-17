import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import LightSaber from "./LightSaber/LightSaber";
import style from "./Phase1.module.css";

import type { Mesh, Object3D } from "three";

function isMesh(node: Object3D | undefined): node is Mesh {
  return !!node && "isMesh" in node && node.isMesh === true;
}

function DeathStar() {
  const { nodes, materials } = useGLTF("/star.glb");
  if (!isMesh(nodes.DeathStar)) return null;
  return (
    <group dispose={null}>
      <mesh
        geometry={nodes.DeathStar.geometry}
        material={materials.DeathStar}
        position={[0, 0, 0]}
        scale={1.8}
      />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={true}
        zoomSpeed={0.6}
        autoRotate={true}
      />
    </group>
  );
}

const Phase1 = ({ active }: { active: boolean }) => {
  return (
    <div>
      <div className={style.phase2}>
        <div className={style.phase2cont}>
          <h1>Portfolio</h1>
          <LightSaber />

          <p>Frontend Developer</p>
        </div>
        <div className={style.imageDiv}>
          <Canvas frameloop={active ? "always" : "never"}>
            <pointLight
              color="#9cc8ee"
              position={[55, 50, 1]}
              decay={0}
              intensity={0.8 * Math.PI}
            />

            <Suspense fallback={null}>
              <DeathStar />
            </Suspense>
          </Canvas>
        </div>
      </div>
    </div>
  );
};

export default Phase1;
