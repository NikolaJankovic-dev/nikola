import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";
import {
  Group,
  Mesh,
  PMREMGenerator,
  MeshBasicMaterial,
  MathUtils,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

type Props = {
  mobile: string;
  progress: MotionValue<number>;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  onReady: () => void;
};

import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function Studio() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(gl);
    const light = generator.fromScene(room, 0.03);
    scene.environment = light.texture;
    scene.environmentIntensity = 0.32;
    invalidate();
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = null;
      light.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

function Devices({ mobile, progress, pointerX, pointerY, onReady }: Props) {
  const [model, phone] = useLoader(
    GLTFLoader,
    ["/work/macbook.glb", "/work/iphone.glb"],
    (loader) => loader.setMeshoptDecoder(MeshoptDecoder),
  );
  const [web, portrait] = useLoader(TextureLoader, ["/work/auto-web.webp", mobile]);
  const laptop = useRef<Group>(null);
  const handset = useRef<Group>(null);
  const width = useThree((state) => state.viewport.width);
  const invalidate = useThree((state) => state.invalidate);
  useMotionValueEvent(progress, "change", () => invalidate());
  useMotionValueEvent(pointerX, "change", () => invalidate());
  useMotionValueEvent(pointerY, "change", () => invalidate());
  const parts = useMemo(() => {
    const mac = model.scene.clone(),
      cell = phone.scene.clone();
    const pivot = mac.getObjectByName("LidPivot")!;
    const materials = [
      [mac.getObjectByName("Screen"), web],
      [cell.getObjectByName("PhoneScreen"), portrait],
    ] as const;
    const displays = materials.map(([mesh, map]) => {
      if (!(mesh instanceof Mesh)) throw Error("Missing device display");
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 4;
      map.needsUpdate = true;
      return (mesh.material = new MeshBasicMaterial({ map, toneMapped: false }));
    });
    return { mac, cell, pivot, hinge: pivot.position.clone(), displays };
  }, [model, phone, web, portrait]);
  useEffect(() => {
    onReady();
    invalidate();
    return () => parts.displays.forEach((m) => m.dispose());
  }, [onReady, invalidate, parts]);
  useFrame(() => {
    const p = progress.get(),
      x = pointerX.get(),
      y = pointerY.get();
    const open = MathUtils.smoothstep(p, 0.32, 0.65);
    const turn = MathUtils.smoothstep(p, 0.32, 0.72);
    const arrive = MathUtils.smoothstep(p, 0.48, 0.84);
    const settle = MathUtils.smoothstep(p, 0.84, 1);
    const base = laptop.current!,
      device = handset.current!;
    base.position.set(-0.87 * arrive + x * 0.05, 0.78 - 2.52 * open + y * 0.04, 0);
    base.rotation.set(
      0.46 - 0.27 * turn + y * 0.02,
      -0.97 + turn * 1.16 - settle * 0.13 + x * 0.056,
      -0.075 * (1 - turn),
      "YXZ",
    );
    base.scale.setScalar((5.9 + turn * 1.1 - settle * 0.4) / 35.48);
    const { pivot, hinge } = parts;
    const { lidClosedX, screenBottomY, screenBottomZ, seatTargetY } = pivot.userData;
    const angle = lidClosedX * (1 - open);
    pivot.rotation.x = angle;
    // Keep the lid clear of the keyboard as the hinge folds down.
    const bottom =
      hinge.y +
      (screenBottomY - hinge.y) * Math.cos(angle) -
      (screenBottomZ - hinge.z) * Math.sin(angle);
    pivot.position.y = hinge.y + Math.max(0, seatTargetY - bottom);
    parts.displays[0].color.setScalar(MathUtils.smoothstep(open, 0.28, 0.88));
    device.visible = arrive > 0;
    device.position.set(
      3.05 + (1 - arrive) * 1.11 + x * 0.12,
      -0.32 - (1 - arrive) * 0.82 - y * 0.09,
      6,
    );
    device.rotation.set(
      0.045 + y * 0.06,
      -3.44 + 3.17 * MathUtils.smoothstep(arrive, 0.18, 0.94) + x * 0.14 + settle * 0.15,
      0.14 * (1 - arrive) - 0.09 + settle * 0.13,
    );
    device.scale.setScalar(
      (0.83 + 0.23 * arrive) * MathUtils.smoothstep(arrive, 0, 0.27) - 0.09 * settle,
    );
  });
  return (
    <group scale={width / 10.45}>
      <group ref={laptop}>
        <primitive object={parts.mac} position={[0, 0.5, 12.2]} />
      </group>
      <group ref={handset}>
        <primitive object={parts.cell} />
      </group>
    </group>
  );
}
export default function DeviceCanvas(props: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 20], zoom: 100 }}
      frameloop="demand"
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      <Studio />
      <hemisphereLight args={["#e4eeff", "#8795aa", 1.25]} />
      <directionalLight position={[-4, 6, 4]} intensity={1.55} />
      <directionalLight position={[4, 3, -4]} color="#85ffd1" intensity={2.5} />
      <directionalLight position={[2, 1, 6]} intensity={0.72} />
      <Devices {...props} />
    </Canvas>
  );
}
