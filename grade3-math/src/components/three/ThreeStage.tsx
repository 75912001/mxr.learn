import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Eye, Move3d, RotateCcw } from 'lucide-react';

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  /** Smoothly animate camera toward a new position & lookAt target */
  flyTo: (pos: [number, number, number], target: [number, number, number]) => void;
}

interface ThreeStageProps {
  heightClass?: string;
  background?: number;
  initialCamera?: {
    position: [number, number, number];
    target: [number, number, number];
    fov?: number;
  };
  presets?: CameraPreset[];
  /** Called once when WebGL scene is ready; return optional per-frame tick & cleanup */
  onSceneReady: (ctx: ThreeSceneContext) => {
    onFrame?: (dt: number, elapsed: number) => void;
    onClick?: (raycaster: THREE.Raycaster, camera: THREE.PerspectiveCamera) => void;
    dispose?: () => void;
  };
  overlayTopLeft?: React.ReactNode;
  overlayBottom?: React.ReactNode;
}

/** Helper: Create a crisp canvas-textured floating label sprite (supports Chinese cleanly!) */
export function createTextSprite(
  text: string,
  options?: {
    bg?: string;
    color?: string;
    border?: string;
    fontSize?: number;
    scale?: number;
  }
): THREE.Sprite {
  const fontSize = options?.fontSize ?? 34;
  const padX = 24;
  const padY = 14;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.font = `900 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
  const metrics = ctx.measureText(text);
  const w = Math.ceil(metrics.width + padX * 2);
  const h = fontSize + padY * 2;
  canvas.width = w;
  canvas.height = h;

  // Rounded pill background
  const r = 16;
  ctx.fillStyle = options?.bg ?? 'rgba(255, 253, 247, 0.94)';
  ctx.strokeStyle = options?.border ?? '#D97706';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(r, 2);
  ctx.lineTo(w - r, 2);
  ctx.quadraticCurveTo(w - 2, 2, w - 2, r);
  ctx.lineTo(w - 2, h - r);
  ctx.quadraticCurveTo(w - 2, h - 2, w - r, h - 2);
  ctx.lineTo(r, h - 2);
  ctx.quadraticCurveTo(2, h - 2, 2, h - r);
  ctx.lineTo(2, r);
  ctx.quadraticCurveTo(2, 2, r, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = `900 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
  ctx.fillStyle = options?.color ?? '#1F2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  const scale = options?.scale ?? 0.012;
  sprite.scale.set(w * scale, h * scale, 1);
  sprite.renderOrder = 20;
  return sprite;
}

export const ThreeStage: React.FC<ThreeStageProps> = ({
  heightClass = 'h-[360px] md:h-[420px]',
  background = 0xfaf6ec,
  initialCamera = { position: [9, 8.5, 11], target: [0, 0.8, 0], fov: 42 },
  presets = [],
  onSceneReady,
  overlayTopLeft,
  overlayBottom,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);
  const flyToRef = useRef<((pos: [number, number, number], target: [number, number, number]) => void) | null>(null);
  const onSceneReadyRef = useRef(onSceneReady);
  onSceneReadyRef.current = onSceneReady;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(200, container.clientWidth);
    const height = Math.max(200, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(background);
    scene.fog = new THREE.Fog(background, 28, 56);

    const camera = new THREE.PerspectiveCamera(initialCamera.fov ?? 42, width / height, 0.1, 100);
    camera.position.set(...initialCamera.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 30;
    controls.target.set(...initialCamera.target);
    controls.update();

    // Warm educational-studio 3-point lighting
    const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0xd6d3d1, 0.95);
    hemiLight.position.set(0, 18, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    dirLight.position.set(10, 18, 12);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 45;
    const d = 14;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.45);
    fillLight.position.set(-12, 8, -10);
    scene.add(fillLight);

    // Smooth camera lerp state
    let flyGoalPos: THREE.Vector3 | null = null;
    let flyGoalTarget: THREE.Vector3 | null = null;

    const flyTo = (pos: [number, number, number], target: [number, number, number]) => {
      flyGoalPos = new THREE.Vector3(...pos);
      flyGoalTarget = new THREE.Vector3(...target);
    };
    flyToRef.current = flyTo;

    // Cancel camera glide if user manually drags
    const onControlStart = () => {
      flyGoalPos = null;
      flyGoalTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    const hooks = onSceneReadyRef.current({ scene, camera, renderer, controls, flyTo });

    // Tap / Click raycasting (distinguish click from drag)
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!hooks.onClick) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return; // was a drag
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      hooks.onClick(raycaster, camera);
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Responsive ResizeObserver
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(200, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (flyGoalPos && flyGoalTarget) {
        camera.position.lerp(flyGoalPos, 1 - Math.exp(-6 * dt));
        controls.target.lerp(flyGoalTarget, 1 - Math.exp(-6 * dt));
        if (
          camera.position.distanceTo(flyGoalPos) < 0.05 &&
          controls.target.distanceTo(flyGoalTarget) < 0.05
        ) {
          flyGoalPos = null;
          flyGoalTarget = null;
        }
      }

      controls.update();
      hooks.onFrame?.(dt, elapsed);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      hooks.dispose?.();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (webglError) {
    return (
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-center text-sm font-bold text-amber-900">
        当前设备浏览器未开启 WebGL 3D 加速，请点击上方切换回「2D 清晰平面」模式继续流畅学习。
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border-2 border-[#E4DAC6] shadow-inner bg-[#FAF6EC]`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left custom overlay */}
      {overlayTopLeft && (
        <div className="absolute top-3 left-3 z-10 pointer-events-auto">{overlayTopLeft}</div>
      )}

      {/* Top-Right Camera Preset HUD */}
      <div className="absolute top-3 right-3 z-10 flex flex-wrap items-center gap-1.5">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => flyToRef.current?.(p.position, p.target)}
            className="px-2.5 py-1.5 rounded-xl bg-white/90 hover:bg-amber-50 border border-stone-200 shadow-xs text-[11px] font-extrabold text-stone-700 inline-flex items-center gap-1 backdrop-blur-xs"
          >
            <Eye className="w-3 h-3 text-amber-600" />
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => flyToRef.current?.(initialCamera.position, initialCamera.target)}
          title="复位 3D 镜头"
          className="p-1.5 rounded-xl bg-white/90 hover:bg-stone-100 border border-stone-200 shadow-xs text-stone-600 backdrop-blur-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Gesture Hint */}
      <div className="absolute bottom-2.5 left-3 z-10 pointer-events-none hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 text-[11px] font-bold text-stone-500 backdrop-blur-xs">
        <Move3d className="w-3.5 h-3.5 text-amber-600" />
        拖拽 360° 旋转 · 滚轮/双指缩放
      </div>

      {overlayBottom && (
        <div className="absolute bottom-2.5 right-3 z-10 pointer-events-auto">{overlayBottom}</div>
      )}
    </div>
  );
};
