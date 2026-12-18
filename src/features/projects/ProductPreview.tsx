import { useEffect, useRef, useState } from "react";
import type Konva from "konva";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { BsArrowCounterclockwise } from "react-icons/bs";

import { shirt } from "./printModels";

export const products = ["Mug", "T-shirt", "Canvas"] as const;
export type Product = (typeof products)[number];

function mug(map: THREE.Texture) {
  const group = new THREE.Group();
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xfffaf5, roughness: 0.21 });
  // A continuous section from the foot, over the lip and down into the cup.
  const profile = [
    [0, -1.14],
    [0.9, -1.14],
    [0.96, -1.13],
    [0.99, -1.1],
    [1, -1.05],
    [1, 1.11],
    [0.993, 1.135],
    [0.97, 1.145],
    [0.945, 1.14],
    [0.93, 1.11],
    [0.93, -0.9],
    [0.91, -0.97],
    [0.85, -1.01],
    [0, -1.01],
  ];
  const body = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    144,
  );
  // Reduce the ambient light reaching the inside of the cup.
  const colors = new Float32Array(body.attributes.position.count * 3);
  for (let i = 0; i < colors.length / 3; i++) {
    const row = i % profile.length;
    const light = row < 9 ? 1 : row === 9 ? 0.66 : 0.18;
    colors.fill(light, i * 3, i * 3 + 3);
  }
  body.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const glaze = ceramic.clone();
  glaze.vertexColors = true;
  group.add(new THREE.Mesh(body, glaze));
  const path = new THREE.CatmullRomCurve3(
    [
      [0.96, 0.76, 0],
      [1.36, 0.8, 0],
      [1.67, 0.63, 0],
      [1.73, 0.28, 0],
      [1.59, -0.18, 0],
      [1.25, -0.55, 0],
      [0.96, -0.67, 0],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  group.add(new THREE.Mesh(new THREE.TubeGeometry(path, 64, 0.121, 24, false), ceramic));
  const wrap = new THREE.CylinderGeometry(
    1.002,
    1.002,
    1.76,
    128,
    1,
    true,
    -1.408,
    2.816,
  );
  const wrapMaterial = new THREE.MeshStandardMaterial({ map, roughness: 0.32 });
  group.add(new THREE.Mesh(wrap, wrapMaterial));
  group.position.x = -0.29;
  return { group, surface: wrapMaterial };
}
function canvasPrint(map: THREE.Texture) {
  const edge = new THREE.MeshStandardMaterial({ color: 0xece1d3, roughness: 0.92 });
  const face = new THREE.MeshStandardMaterial({ map, roughness: 0.86 });
  const group = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2, 0.15), [
    edge,
    edge,
    edge,
    edge,
    face,
    edge,
  ]);
  return { group, surface: face };
}

export function ProductPreview({
  layer,
  product,
}: {
  layer: Konva.Layer;
  product: Product;
}) {
  const host = useRef<HTMLDivElement>(null);
  const switchProduct = useRef<(name: Product) => void>(() => {});
  const reset = useRef<() => void>(() => {});
  const [shirtStatus, setShirtStatus] = useState("Loading T-shirt?");
  const [error, setError] = useState(false);
  useEffect(() => {
    const node = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setError(true);
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 50);
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const light = pmrem.fromScene(room, 0.045);
    scene.environment = light.texture;
    scene.environmentIntensity = 0.32;
    room.dispose();
    pmrem.dispose();
    const defaultKeyIntensity = 1.55;
    const key = new THREE.DirectionalLight(0xfff4eb, defaultKeyIntensity);
    key.position.set(-3, 4, 4);
    const rim = new THREE.DirectionalLight(0xff7356, 1.4);
    rim.position.set(4, 2, -4);
    const map = new THREE.CanvasTexture(layer.getNativeCanvasElement());
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const live = new THREE.CanvasTexture(layer.getNativeCanvasElement());
    live.colorSpace = THREE.SRGBColorSpace;
    live.generateMipmaps = false;
    live.minFilter = THREE.LinearFilter;
    const previews = {
      Mug: mug(map),
      "T-shirt": shirt(map, (ok) => {
        setShirtStatus(ok ? "" : "Could not load T-shirt.");
        if (ok && current === "T-shirt") render();
      }),
      Canvas: canvasPrint(map),
    };
    const models = new THREE.Group();
    let current: Product = "Mug";
    for (const name of products) {
      previews[name].group.visible = name === current;
      models.add(previews[name].group);
    }
    scene.add(models, key, rim);
    const surfaces = Object.values(previews).map((model) => model.surface);
    const canvas = renderer.domElement;
    canvas.className = "block size-full cursor-grab active:cursor-grabbing";
    canvas.setAttribute("aria-label", "3D Mug preview");
    node.append(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.position.set(0.5, 1.65, 6.2);
    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI - 0.35;
    reset.current = () => controls.reset();
    function render() {
      renderer.render(scene, camera);
    }
    let settle: number | undefined;
    function applyTexture(texture: THREE.CanvasTexture) {
      for (const material of surfaces) material.map = texture;
      texture.needsUpdate = true;
      render();
    }
    function paint() {
      // Konva batches edits per frame. Only build mipmaps once editing pauses.
      applyTexture(live);
      clearTimeout(settle);
      settle = window.setTimeout(() => applyTexture(map), 140);
    }
    let transition: Animation | undefined;
    switchProduct.current = (name) => {
      transition?.cancel();
      if (name === current) return;
      const swap = () => {
        previews[current].group.visible = false;
        current = name;
        key.intensity = name === "T-shirt" ? 1.28 : defaultKeyIntensity;
        previews[name].group.visible = true;
        canvas.setAttribute("aria-label", "3D " + name + " preview");
        if (name === "Mug") camera.position.set(0.5, 1.65, 6.2);
        else if (name === "Canvas") camera.position.set(1.65, 0.8, 6.2);
        else camera.position.set(1.95, 0.28, 5.9);
        controls.update();
        controls.saveState();
        render();
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
      transition = canvas.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(-18px)" },
        ],
        { duration: 190, easing: "ease-in" },
      );
      transition.onfinish = () => {
        swap();
        transition = canvas.animate(
          [
            { opacity: 0, transform: "translateY(18px) scale(.94)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 260, easing: "ease-out" },
        );
      };
    };
    function resize() {
      const w = node.clientWidth,
        h = node.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.zoom = Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      render();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    controls.addEventListener("change", render);
    layer.on("draw.preview", paint);
    return () => {
      observer.disconnect();
      controls.dispose();
      layer.off("draw.preview", paint);
      clearTimeout(settle);
      transition?.cancel();
      live.dispose();
      previews["T-shirt"].dispose();
      models.traverse((child) => {
        if (child instanceof THREE.InstancedMesh) child.dispose();
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          for (const material of [child.material].flat()) material.dispose();
        }
      });
      map.dispose();
      light.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [layer]);
  useEffect(() => {
    switchProduct.current(product);
  }, [product, layer]);
  return (
    <div className="relative h-full w-full">
      <div ref={host} className="absolute inset-0" />
      {!error && product === "T-shirt" && shirtStatus && (
        <p role="status" className="absolute inset-x-0 top-1/2 text-center">
          {shirtStatus}
        </p>
      )}
      {error ? (
        <p className="absolute inset-x-4 top-1/2 text-center">
          Enable WebGL to see the 3D preview.
        </p>
      ) : (
        <button
          aria-label="Reset view"
          onClick={() => reset.current()}
          className="absolute right-3 bottom-3 grid size-10 cursor-pointer place-items-center rounded-full border border-solid border-white/15 bg-black/40 text-white hover:text-solar"
        >
          <BsArrowCounterclockwise />
        </button>
      )}
    </div>
  );
}
