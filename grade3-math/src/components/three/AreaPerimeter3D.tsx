import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ThreeStage, createTextSprite, type CameraPreset } from './ThreeStage';

export interface AreaPerimeter3DProps {
  mode: 'perimeter-rect' | 'perimeter-wall' | 'perimeter-join' | 'area-tiles';
  width: number;
  height: number;
  /** For perimeter: 0..4 edges built */
  antStep?: number;
  /** For area: 0..height rows dropped */
  filledRows?: number;
}

interface DropAnim {
  mesh: THREE.Object3D;
  fromY: number;
  toY: number;
  startTime: number;
  duration: number;
  scaleAnim?: boolean;
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'iso', label: '斜视 3D', position: [7.5, 8.2, 9.2], target: [0, 0.3, 0] },
  { id: 'top', label: '正顶俯视', position: [0, 14.5, 0.5], target: [0, 0, 0] },
  { id: 'low', label: '低角看围栏/砖厚', position: [0.5, 3.8, 10.5], target: [0, 0.6, 0] },
];

function createFenceSegment(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  color: number,
  ghost = false
): THREE.Group {
  const g = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.45,
    transparent: ghost,
    opacity: ghost ? 0.32 : 1,
    emissive: ghost ? 0x000000 : color,
    emissiveIntensity: ghost ? 0 : 0.12,
  });

  // Top & bottom horizontal rails
  for (const ry of [0.28, 0.64]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, len), mat);
    rail.position.set(cx, ry, cz);
    rail.rotation.y = angle;
    rail.castShadow = !ghost;
    g.add(rail);
  }

  // Fence posts along segment
  const posts = Math.max(2, Math.round(len) + 1);
  for (let i = 0; i < posts; i++) {
    const t = i / (posts - 1);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.16), mat);
    post.position.set(x1 + dx * t, 0.425, z1 + dz * t);
    post.castShadow = !ghost;
    g.add(post);
  }
  return g;
}

export const AreaPerimeter3D: React.FC<AreaPerimeter3DProps> = (props) => {
  const propsRef = useRef(props);
  propsRef.current = props;

  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const antMeshRef = useRef<THREE.Group | null>(null);
  const animsRef = useRef<DropAnim[]>([]);
  const elapsedRef = useRef(0);

  const rebuild = () => {
    const group = dynamicGroupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      const ch = group.children[0];
      group.remove(ch);
      ch.traverse((o) => {
        if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
        const m = (o as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
        else if (m) m.dispose();
      });
    }

    const p = propsRef.current;
    const now = elapsedRef.current;
    const anims: DropAnim[] = [];

    const totalW = p.mode === 'perimeter-join' ? p.width * 2 : p.width;
    const totalH = p.height;
    const halfW = totalW / 2;
    const halfH = totalH / 2;

    // 1. Base lawn(s)
    if (p.mode === 'perimeter-join') {
      const leftLawn = new THREE.Mesh(
        new THREE.BoxGeometry(p.width, 0.18, totalH),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8 })
      );
      leftLawn.position.set(-p.width / 2, 0.09, 0);
      leftLawn.receiveShadow = true;
      group.add(leftLawn);

      const rightLawn = new THREE.Mesh(
        new THREE.BoxGeometry(p.width, 0.18, totalH),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.8 })
      );
      rightLawn.position.set(p.width / 2, 0.09, 0);
      rightLawn.receiveShadow = true;
      group.add(rightLawn);

      // Outer orange perimeter fence
      group.add(createFenceSegment(-halfW, -halfH, halfW, -halfH, 0xea580c));
      group.add(createFenceSegment(halfW, -halfH, halfW, halfH, 0x0284c7));
      group.add(createFenceSegment(halfW, halfH, -halfW, halfH, 0xea580c));
      group.add(createFenceSegment(-halfW, halfH, -halfW, -halfH, 0x0284c7));

      // Translucent sunken middle shared edge!
      const ghostFence = createFenceSegment(0, -halfH, 0, halfH, 0x9ca3af, true);
      ghostFence.position.y = -0.25;
      group.add(ghostFence);

      const ghostLabel = createTextSprite('重合边藏在里面（不算周长！）', {
        bg: 'rgba(255,255,255,0.92)',
        color: '#6B7280',
        border: '#9CA3AF',
        fontSize: 24,
        scale: 0.01,
      });
      ghostLabel.position.set(0, 1.35, 0);
      group.add(ghostLabel);
    } else {
      // Standard lawn slab
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(totalW, 0.18, totalH),
        new THREE.MeshStandardMaterial({
          color: p.mode === 'area-tiles' ? 0xfef9c3 : 0xbbf7d0,
          roughness: 0.85,
        })
      );
      lawn.position.y = 0.09;
      lawn.receiveShadow = true;
      group.add(lawn);

      // Subtle 1x1 unit grid lines etched on top of the lawn
      const gridPts: THREE.Vector3[] = [];
      for (let c = 0; c <= totalW; c++) {
        gridPts.push(new THREE.Vector3(-halfW + c, 0.19, -halfH), new THREE.Vector3(-halfW + c, 0.19, halfH));
      }
      for (let r = 0; r <= totalH; r++) {
        gridPts.push(new THREE.Vector3(-halfW, 0.19, -halfH + r), new THREE.Vector3(halfW, 0.19, -halfH + r));
      }
      group.add(
        new THREE.LineSegments(
          new THREE.BufferGeometry().setFromPoints(gridPts),
          new THREE.LineBasicMaterial({ color: 0x78716c, transparent: true, opacity: 0.35 })
        )
      );
    }

    // 2. Wall mode brick wall along back edge
    if (p.mode === 'perimeter-wall') {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(totalW + 1.4, 1.85, 0.45),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.78 })
      );
      wall.position.set(0, 0.92, -halfH - 0.24);
      wall.castShadow = true;
      wall.receiveShadow = true;
      group.add(wall);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(totalW + 1.56, 0.16, 0.56),
        new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 })
      );
      cap.position.set(0, 1.9, -halfH - 0.24);
      group.add(cap);

      const wallTag = createTextSprite('🧱 院墙（这面不用围篱笆！）', {
        bg: '#991B1B',
        color: '#FFFFFF',
        border: '#FFFFFF',
        fontSize: 26,
        scale: 0.0105,
      });
      wallTag.position.set(0, 2.55, -halfH - 0.24);
      group.add(wallTag);
    }

    // 3. Animated Perimeter Fences
    if (p.mode === 'perimeter-rect' || p.mode === 'perimeter-wall') {
      const step = p.antStep ?? 0;
      const edges: [number, number, number, number, number][] =
        p.mode === 'perimeter-rect'
          ? [
              [-halfW, -halfH, halfW, -halfH, 0xea580c],
              [halfW, -halfH, halfW, halfH, 0x0284c7],
              [halfW, halfH, -halfW, halfH, 0xea580c],
              [-halfW, halfH, -halfW, -halfH, 0x0284c7],
            ]
          : [
              [halfW, -halfH, halfW, halfH, 0x0284c7],
              [halfW, halfH, -halfW, halfH, 0xea580c],
              [-halfW, halfH, -halfW, -halfH, 0x0284c7],
            ];

      edges.forEach(([x1, z1, x2, z2, col], idx) => {
        if (step > idx) {
          const fence = createFenceSegment(x1, z1, x2, z2, col);
          group.add(fence);
          if (idx === step - 1) {
            fence.scale.y = 0.05;
            anims.push({
              mesh: fence,
              fromY: 0,
              toY: 0,
              startTime: now,
              duration: 0.32,
              scaleAnim: true,
            });
          }
        }
      });

      // Position cute glowing 3D ant at end of current step
      if (antMeshRef.current) {
        if (step > 0 && step <= edges.length) {
          const active = edges[step - 1];
          antMeshRef.current.visible = true;
          antMeshRef.current.position.set(active[2], 0.55, active[3]);
        } else {
          antMeshRef.current.visible = false;
        }
      }
    } else if (antMeshRef.current) {
      antMeshRef.current.visible = false;
    }

    // 4. Area 3D Dropping Emerald Square Tiles + Crisp Orange Perimeter Rim
    if (p.mode === 'area-tiles') {
      const rows = Math.min(totalH, p.filledRows ?? 0);

      // Subtle orange perimeter frame around the outside so kids see Perimeter (ring) vs Area (tiles)
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
      const topRim = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.24, 0.28, 0.14), rimMat);
      topRim.position.set(0, 0.22, -halfH - 0.07);
      const botRim = topRim.clone();
      botRim.position.z = halfH + 0.07;
      const leftRim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, totalH + 0.24), rimMat);
      leftRim.position.set(-halfW - 0.07, 0.22, 0);
      const rightRim = leftRim.clone();
      rightRim.position.x = halfW + 0.07;
      group.add(topRim, botRim, leftRim, rightRim);

      const tileGeo = new THREE.BoxGeometry(0.88, 0.24, 0.88);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < totalW; c++) {
          const tileMat = new THREE.MeshStandardMaterial({
            color: (r + c) % 2 === 0 ? 0x10b981 : 0x34d399,
            roughness: 0.32,
            metalness: 0.06,
          });
          const tile = new THREE.Mesh(tileGeo, tileMat);
          const tx = -halfW + c + 0.5;
          const tz = -halfH + r + 0.5;
          tile.castShadow = true;
          tile.receiveShadow = true;

          // Animate the newest row dropping in with staggered bounce!
          if (r === rows - 1) {
            tile.position.set(tx, 3.2, tz);
            anims.push({
              mesh: tile,
              fromY: 3.2,
              toY: 0.31,
              startTime: now + c * 0.035,
              duration: 0.36,
            });
          } else {
            tile.position.set(tx, 0.31, tz);
          }
          group.add(tile);
        }
      }
    }

    // Dimension Labels
    const lenLabel = createTextSprite(`长 ${totalW}`, {
      bg: '#FFF7ED',
      color: '#C2410C',
      border: '#EA580C',
      fontSize: 30,
      scale: 0.0105,
    });
    lenLabel.position.set(0, 0.55, halfH + 0.95);
    group.add(lenLabel);

    const widLabel = createTextSprite(`宽 ${totalH}`, {
      bg: '#F0F9FF',
      color: '#0369A1',
      border: '#0284C7',
      fontSize: 30,
      scale: 0.0105,
    });
    widLabel.position.set(halfW + 1.05, 0.55, 0);
    group.add(widLabel);

    animsRef.current = anims;
  };

  useEffect(() => {
    rebuild();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.mode, props.width, props.height, props.antStep, props.filledRows]);

  return (
    <ThreeStage
      heightClass="h-[340px] md:h-[400px]"
      background={0xfaf6ec}
      initialCamera={{ position: [7.5, 8.2, 9.2], target: [0, 0.3, 0], fov: 40 }}
      presets={CAMERA_PRESETS}
      overlayTopLeft={
        <div className="px-3 py-1.5 rounded-xl bg-white/90 border border-emerald-200 shadow-xs text-xs font-extrabold text-emerald-900 backdrop-blur-xs">
          {props.mode === 'area-tiles'
            ? '🟩 3D 铺砖面积沙盘（橙框=周长 · 绿砖=面积）'
            : '🧱 3D 围栏周长沙盘（立起的围栏=周长一圈）'}
        </div>
      }
      onSceneReady={({ scene }) => {
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(38, 38),
          new THREE.MeshStandardMaterial({ color: 0xf5efe0, roughness: 0.94 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.01;
        floor.receiveShadow = true;
        scene.add(floor);

        // Cute 3D Ant / Glowing Explorer Sphere
        const antGroup = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.3 });
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), bodyMat);
        head.position.z = 0.26;
        const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), bodyMat);
        const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), bodyMat);
        abdomen.position.z = -0.28;
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(0.32, 0.44, 20),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = -0.2;
        antGroup.add(head, thorax, abdomen, halo);
        antGroup.visible = false;
        scene.add(antGroup);
        antMeshRef.current = antGroup;

        const dyn = new THREE.Group();
        scene.add(dyn);
        dynamicGroupRef.current = dyn;
        rebuild();

        return {
          onFrame: (_dt, elapsed) => {
            elapsedRef.current = elapsed;
            for (const a of animsRef.current) {
              const rawT = (elapsed - a.startTime) / a.duration;
              if (rawT < 0) continue;
              const t = Math.min(1, rawT);
              if (a.scaleAnim) {
                // Elastic pop up
                const s = 1 - Math.pow(1 - t, 3);
                a.mesh.scale.y = Math.max(0.05, s);
              } else {
                // Ease-out bounce drop for tiles
                const ease = 1 - Math.pow(1 - t, 3);
                const bounce = t > 0.7 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.14 : 0;
                a.mesh.position.y = THREE.MathUtils.lerp(a.fromY, a.toY, ease) + bounce;
              }
            }
            if (antMeshRef.current && antMeshRef.current.visible) {
              antMeshRef.current.position.y = 0.52 + Math.abs(Math.sin(elapsed * 8)) * 0.14;
              antMeshRef.current.rotation.y = elapsed * 2.5;
            }
          },
        };
      }}
    />
  );
};
