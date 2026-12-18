import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export function shirt(map: THREE.Texture, onLoad: (ok: boolean) => void) {
  const group = new THREE.Group();
  const surface = new THREE.MeshStandardMaterial({
    map,
    roughness: 0.85,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  let disposed = false;
  let cotton: THREE.Texture | null = null;
  new GLTFLoader().load(
    "/work/pf-tshirt.glb",
    ({ scene }) => {
      scene.traverse((mesh) => {
        if (!(mesh instanceof THREE.Mesh)) return;
        if (disposed) {
          mesh.geometry.dispose();
          mesh.material.normalMap?.dispose();
          mesh.material.dispose();
          return;
        }
        if (mesh.name.startsWith("TshirtPrint")) {
          mesh.visible = mesh.name === "TshirtPrintLandscape";
          if (mesh.visible) {
            mesh.material.dispose();
            mesh.material = surface;
            // Convert glTF UVs once so all products share the live canvas.
            const uv = mesh.geometry.attributes.uv;
            for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
          }
        } else {
          cotton = mesh.material.normalMap;
          mesh.material.color.set(0xffffff);
          mesh.material.roughness = 0.88;
          mesh.material.metalness = 0;
        }
      });
      if (disposed) return;
      const bounds = new THREE.Box3().setFromObject(scene);
      scene.position.sub(bounds.getCenter(new THREE.Vector3()));
      group.scale.setScalar(3.12 / bounds.getSize(new THREE.Vector3()).x);
      group.scale.y *= 1.09;
      group.add(scene);
      onLoad(true);
    },
    undefined,
    () => {
      if (!disposed) onLoad(false);
    },
  );
  return {
    group,
    surface,
    dispose() {
      disposed = true;
      cotton?.dispose();
      surface.dispose();
    },
  };
}
