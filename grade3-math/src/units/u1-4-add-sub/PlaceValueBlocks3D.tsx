import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ThreeStage, createTextSprite, type CameraPreset } from '../../components/three/ThreeStage';

export interface PlaceValue3DProps {
  op: '+' | '-';
  phase: 'ones' | 'tens' | 'hundreds' | 'done';
  aH: number;
  aT: number;
  aO: number;
  bH: number;
  bT: number;
  bO: number;
  carryToTens: boolean;
  carryToHundreds: boolean;
  borrowedHForZero: boolean;
  borrowedForOnes: boolean;
  borrowedForTens: boolean;
  origAT: number;
  origAO: number;
}

interface AnimatedMesh {
  mesh: THREE.Object3D;
  from: THREE.Vector3;
  to: THREE.Vector3;
  startTime: number;
  duration: number;
  arcHeight: number;
  targetScale: number;
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'iso', label: '斜视 3D', position: [0.5, 8.8, 12.2], target: [0.2, 0.8, 0.2] },
  { id: 'top', label: '正顶俯视', position: [0.2, 15.5, 0.8], target: [0.2, 0, 0.2] },
  { id: 'focus', label: '近看十位个位', position: [3.2, 5.8, 8.4], target: [2.2, 0.8, 0.2] },
];

/** Build a tactile 3D Hundred Flat (10x10 embossed slab) */
function createHundredFlat(color: number, crossed = false, isCarry = false): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(1.7, 1.7, 0.18);
  const mat = new THREE.MeshStandardMaterial({
    color: isCarry ? 0xf43f5e : color,
    roughness: 0.38,
    metalness: 0.05,
    transparent: crossed,
    opacity: crossed ? 0.28 : 1,
  });
  const slab = new THREE.Mesh(geo, mat);
  slab.castShadow = !crossed;
  slab.receiveShadow = true;
  group.add(slab);

  // Crisp grid lines on the front face so kids see 10x10 structure
  const edges = new THREE.EdgesGeometry(geo);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: isCarry ? 0x9f1239 : 0x92400e, transparent: true, opacity: crossed ? 0.25 : 0.7 })
  );
  group.add(line);

  // Subtle 5x5 divider cross lines
  const gridMat = new THREE.LineBasicMaterial({ color: 0xb45309, transparent: true, opacity: crossed ? 0.15 : 0.35 });
  const points: THREE.Vector3[] = [];
  for (let i = -3; i <= 3; i++) {
    const p = i * 0.22;
    points.push(new THREE.Vector3(-0.82, p, 0.1), new THREE.Vector3(0.82, p, 0.1));
    points.push(new THREE.Vector3(p, -0.82, 0.1), new THREE.Vector3(p, 0.82, 0.1));
  }
  const gridGeo = new THREE.BufferGeometry().setFromPoints(points);
  group.add(new THREE.LineSegments(gridGeo, gridMat));
  return group;
}

/** Build a tactile 3D Ten Rod (10-unit segmented bar) */
function createTenRod(color: number, crossed = false, isHighlight = false): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.26, 1.75, 0.26);
  const mat = new THREE.MeshStandardMaterial({
    color: isHighlight ? 0xf43f5e : color,
    roughness: 0.34,
    metalness: 0.06,
    transparent: crossed,
    opacity: crossed ? 0.28 : 1,
  });
  const bar = new THREE.Mesh(geo, mat);
  bar.castShadow = !crossed;
  bar.receiveShadow = true;
  group.add(bar);

  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: isHighlight ? 0x9f1239 : 0x0369a1, transparent: true, opacity: crossed ? 0.25 : 0.75 })
  );
  group.add(edge);
  return group;
}

/** Build a tactile 3D One Cube */
function createOneCube(color: number, crossed = false): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.36, 0.36, 0.36);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.32,
    metalness: 0.05,
    transparent: crossed,
    opacity: crossed ? 0.25 : 1,
  });
  const cube = new THREE.Mesh(geo, mat);
  cube.castShadow = !crossed;
  cube.receiveShadow = true;
  group.add(cube);

  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: 0x047857, transparent: true, opacity: crossed ? 0.2 : 0.7 })
  );
  group.add(edge);
  return group;
}

export const PlaceValueBlocks3D: React.FC<PlaceValue3DProps> = (props) => {
  const propsRef = useRef(props);
  propsRef.current = props;

  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const animListRef = useRef<AnimatedMesh[]>([]);
  const clockElapsedRef = useRef(0);
  const zoneHighlightRef = useRef<{ h?: THREE.Mesh; t?: THREE.Mesh; o?: THREE.Mesh }>({});

  const rebuildBlocks = () => {
    const group = dynamicGroupRef.current;
    if (!group) return;

    // Dispose previous dynamic blocks cleanly
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
        else if (m) m.dispose();
      });
    }

    const p = propsRef.current;
    const now = clockElapsedRef.current;
    const anims: AnimatedMesh[] = [];

    // Highlight active column mat
    const zh = zoneHighlightRef.current;
    if (zh.h) (zh.h.material as THREE.MeshStandardMaterial).emissiveIntensity = p.phase === 'hundreds' ? 0.25 : 0;
    if (zh.t) (zh.t.material as THREE.MeshStandardMaterial).emissiveIntensity = p.phase === 'tens' || (p.op === '-' && p.borrowedHForZero && p.phase === 'ones') ? 0.25 : 0;
    if (zh.o) (zh.o.material as THREE.MeshStandardMaterial).emissiveIntensity = p.phase === 'ones' ? 0.25 : 0;

    // 1. HUNDREDS COLUMN (x = -4.2)
    for (let i = 0; i < p.aH; i++) {
      const crossed = p.op === '-' && p.phase === 'done' && i >= p.aH - p.bH;
      const flat = createHundredFlat(0xf59e0b, crossed, false);
      const col = i % 2;
      const row = Math.floor(i / 2);
      const target = new THREE.Vector3(-5.0 + col * 1.9, 0.9 + (crossed ? 0.7 : 0), -1.4 + row * 0.48);
      flat.position.copy(target);
      group.add(flat);
      if (crossed) {
        anims.push({
          mesh: flat,
          from: new THREE.Vector3(target.x, 0.9, target.z),
          to: new THREE.Vector3(target.x, 2.2, target.z),
          startTime: now + i * 0.04,
          duration: 0.45,
          arcHeight: 0.2,
          targetScale: 0.78,
        });
      }
    }
    if (p.op === '+' && p.carryToHundreds) {
      const carryFlat = createHundredFlat(0xf43f5e, false, true);
      const to = new THREE.Vector3(-4.0, 2.35, 0.4);
      carryFlat.position.set(0.2, 1.5, 0);
      group.add(carryFlat);
      anims.push({
        mesh: carryFlat,
        from: new THREE.Vector3(0.2, 1.5, 0),
        to,
        startTime: now,
        duration: 0.65,
        arcHeight: 2.2,
        targetScale: 1,
      });
    }
    if (p.op === '+') {
      for (let i = 0; i < p.bH; i++) {
        const flat = createHundredFlat(0xfbbf24, false, false);
        flat.scale.setScalar(0.75);
        flat.position.set(-5.0 + (i % 3) * 1.35, 0.65, 2.1 + Math.floor(i / 3) * 0.45);
        group.add(flat);
      }
    }

    // 2. TENS COLUMN (x = 0.2)
    for (let i = 0; i < p.aT; i++) {
      const isBorrowedNew =
        p.op === '-' && ((p.borrowedHForZero && i >= 0) || (p.borrowedForTens && i >= p.origAT));
      const crossed =
        p.op === '-' && (p.phase === 'hundreds' || p.phase === 'done') && i >= p.aT - p.bT;
      const rod = createTenRod(isBorrowedNew ? 0x38bdf8 : 0x0ea5e9, crossed, false);
      const col = i % 5;
      const row = Math.floor(i / 5);
      const to = new THREE.Vector3(-1.1 + col * 0.62, 0.92, -1.5 + row * 0.72);
      group.add(rod);

      if (isBorrowedNew && p.phase !== 'done') {
        const from = new THREE.Vector3(-4.0, 1.8, -0.5);
        rod.position.copy(from);
        anims.push({
          mesh: rod,
          from,
          to,
          startTime: now + (i % 10) * 0.035,
          duration: 0.55,
          arcHeight: 1.9,
          targetScale: 1,
        });
      } else if (crossed) {
        rod.position.copy(to);
        anims.push({
          mesh: rod,
          from: to.clone(),
          to: new THREE.Vector3(to.x, 2.2, to.z),
          startTime: now + i * 0.03,
          duration: 0.42,
          arcHeight: 0.2,
          targetScale: 0.78,
        });
      } else {
        rod.position.copy(to);
      }
    }
    if (p.op === '+' && p.carryToTens) {
      const carryRod = createTenRod(0xf43f5e, false, true);
      const to = new THREE.Vector3(0.2, 2.15, 0.55);
      carryRod.position.set(4.2, 1.0, 0);
      group.add(carryRod);
      anims.push({
        mesh: carryRod,
        from: new THREE.Vector3(4.2, 1.0, 0),
        to,
        startTime: now,
        duration: 0.6,
        arcHeight: 2.0,
        targetScale: 1.08,
      });
    }
    if (p.op === '+') {
      for (let i = 0; i < p.bT; i++) {
        const rod = createTenRod(0x7dd3fc, false, false);
        rod.scale.setScalar(0.82);
        rod.position.set(-1.1 + (i % 5) * 0.58, 0.75, 2.0 + Math.floor(i / 5) * 0.65);
        group.add(rod);
      }
    }

    // 3. ONES COLUMN (x = 4.4)
    for (let i = 0; i < p.aO; i++) {
      const isBorrowedExtra = p.op === '-' && p.borrowedForOnes && i >= p.origAO;
      const crossed = p.op === '-' && p.phase !== 'ones' && i >= p.aO - p.bO;
      const cube = createOneCube(isBorrowedExtra ? 0x34d399 : 0x10b981, crossed);
      const col = i % 5;
      const row = Math.floor(i / 5);
      const to = new THREE.Vector3(3.1 + col * 0.62, 0.24, -1.6 + row * 0.64);
      group.add(cube);

      if (isBorrowedExtra && p.phase === 'ones') {
        const from = new THREE.Vector3(0.5, 1.6, -0.5);
        cube.position.copy(from);
        anims.push({
          mesh: cube,
          from,
          to,
          startTime: now + (i - p.origAO) * 0.035,
          duration: 0.52,
          arcHeight: 1.8,
          targetScale: 1,
        });
      } else if (crossed) {
        cube.position.copy(to);
        anims.push({
          mesh: cube,
          from: to.clone(),
          to: new THREE.Vector3(to.x, 1.35, to.z),
          startTime: now + i * 0.025,
          duration: 0.4,
          arcHeight: 0.15,
          targetScale: 0.75,
        });
      } else {
        cube.position.copy(to);
      }
    }
    if (p.op === '+') {
      for (let i = 0; i < p.bO; i++) {
        const cube = createOneCube(0x6ee7b7, false);
        cube.position.set(3.1 + (i % 5) * 0.62, 0.24, 1.9 + Math.floor(i / 5) * 0.62);
        group.add(cube);
      }
    }

    animListRef.current = anims;
  };

  useEffect(() => {
    rebuildBlocks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    props.op,
    props.phase,
    props.aH,
    props.aT,
    props.aO,
    props.bH,
    props.bT,
    props.bO,
    props.carryToTens,
    props.carryToHundreds,
    props.borrowedHForZero,
    props.borrowedForOnes,
    props.borrowedForTens,
  ]);

  return (
    <ThreeStage
      heightClass="h-[340px] md:h-[385px]"
      initialCamera={{ position: [0.5, 8.8, 12.2], target: [0.2, 0.8, 0.2], fov: 40 }}
      presets={CAMERA_PRESETS}
      overlayTopLeft={
        <div className="px-3 py-1.5 rounded-xl bg-white/90 border border-amber-200 shadow-xs text-xs font-extrabold text-amber-900 backdrop-blur-xs">
          🧊 3D 十进制立体数位积木台
        </div>
      }
      onSceneReady={({ scene }) => {
        // Warm wooden desk ground plane
        const desk = new THREE.Mesh(
          new THREE.PlaneGeometry(36, 26),
          new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.92 })
        );
        desk.rotation.x = -Math.PI / 2;
        desk.position.y = -0.02;
        desk.receiveShadow = true;
        scene.add(desk);

        // 3 color-coded tactile zone mats
        const makeZone = (x: number, color: number, emissive: number, title: string) => {
          const mat = new THREE.MeshStandardMaterial({
            color,
            emissive,
            emissiveIntensity: 0,
            roughness: 0.85,
          });
          const pad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 6.2), mat);
          pad.position.set(x, 0, 0.3);
          pad.receiveShadow = true;
          scene.add(pad);

          const label = createTextSprite(title, {
            bg: 'rgba(255,255,255,0.95)',
            border: `#${emissive.toString(16).padStart(6, '0')}`,
            fontSize: 30,
            scale: 0.011,
          });
          label.position.set(x, 0.45, -3.15);
          scene.add(label);
          return pad;
        };

        zoneHighlightRef.current = {
          h: makeZone(-4.1, 0xfef3c7, 0xf59e0b, '百位 (100)'),
          t: makeZone(0.2, 0xe0f2fe, 0x0ea5e9, '十位 (10)'),
          o: makeZone(4.4, 0xd1fae5, 0x10b981, '个位 (1)'),
        };

        const dynamicGroup = new THREE.Group();
        scene.add(dynamicGroup);
        dynamicGroupRef.current = dynamicGroup;
        rebuildBlocks();

        return {
          onFrame: (_dt, elapsed) => {
            clockElapsedRef.current = elapsed;
            for (const anim of animListRef.current) {
              const rawT = (elapsed - anim.startTime) / anim.duration;
              if (rawT < 0) continue;
              const t = Math.min(1, rawT);
              // Ease-out cubic
              const ease = 1 - Math.pow(1 - t, 3);
              anim.mesh.position.lerpVectors(anim.from, anim.to, ease);
              anim.mesh.position.y += Math.sin(t * Math.PI) * anim.arcHeight;
              const s = THREE.MathUtils.lerp(1, anim.targetScale, ease);
              anim.mesh.scale.setScalar(s);
            }
          },
        };
      }}
    />
  );
};
