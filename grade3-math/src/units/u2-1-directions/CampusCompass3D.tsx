import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  ThreeStage,
  createTextSprite,
  type CameraPreset,
  type ThreeSceneContext,
} from '../../components/three/ThreeStage';
import { CAMPUS_PLACES, getDirectionBetween, type CampusPlace } from './CompassMapLab';

interface CampusCompass3DProps {
  centerId: string;
  targetId: string | null;
  pickMode: 'center' | 'target';
  onSelectBuilding: (placeId: string) => void;
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'iso', label: '斜视全景', position: [0, 13.5, 14.5], target: [0, 0.5, 0] },
  { id: 'top', label: '地图俯视(上北下南)', position: [0, 20.5, 0.6], target: [0, 0, 0] },
  { id: 'low', label: '低空漫游', position: [8.5, 6.2, 11.5], target: [0, 1, 0] },
];

function placeCoords(p: CampusPlace): [number, number] {
  return [(p.col - 1) * 4.2, (p.row - 1) * 4.2];
}

function buildStylizedBuilding(place: CampusPlace): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.85 });
  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 2.8), baseMat);
  pad.position.y = 0.08;
  pad.receiveShadow = true;
  g.add(pad);

  const addBox = (
    w: number,
    h: number,
    d: number,
    color: number,
    y: number,
    x = 0,
    z = 0
  ) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.45 })
    );
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  switch (place.id) {
    case 'teaching': {
      addBox(2.3, 1.4, 1.5, 0xfef3c7, 0.86);
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.75, 0.85, 4),
        new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 })
      );
      roof.position.y = 1.98;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      g.add(roof);
      break;
    }
    case 'library': {
      addBox(2.0, 1.15, 1.8, 0xe0f2fe, 0.74);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      dome.position.y = 1.3;
      dome.castShadow = true;
      g.add(dome);
      break;
    }
    case 'playground': {
      const pitch = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.12, 1.9),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 })
      );
      pitch.position.y = 0.2;
      pitch.receiveShadow = true;
      g.add(pitch);
      const track = new THREE.Mesh(
        new THREE.TorusGeometry(1.12, 0.12, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.7 })
      );
      track.rotation.x = Math.PI / 2;
      track.position.y = 0.24;
      g.add(track);
      break;
    }
    case 'tech': {
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.0, 1.55, 16),
        new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.38 })
      );
      tower.position.y = 0.94;
      tower.castShadow = true;
      g.add(tower);
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.2 })
      );
      orb.position.y = 1.88;
      orb.castShadow = true;
      g.add(orb);
      break;
    }
    case 'gym': {
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, 2.2, 16, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
      );
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = Math.PI / 2;
      arch.position.y = 0.2;
      arch.castShadow = true;
      g.add(arch);
      break;
    }
    case 'canteen': {
      addBox(2.1, 1.05, 1.7, 0xffedd5, 0.68);
      addBox(2.3, 0.28, 1.9, 0xfb923c, 1.32);
      break;
    }
    case 'art': {
      addBox(1.9, 1.1, 1.7, 0xf3e8ff, 0.7);
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.3, 0.85, 6),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.45 })
      );
      roof.position.y = 1.66;
      roof.castShadow = true;
      g.add(roof);
      break;
    }
    case 'gate': {
      addBox(0.42, 1.5, 0.42, 0xdc2626, 0.9, -0.8, 0);
      addBox(0.42, 1.5, 0.42, 0xdc2626, 0.9, 0.8, 0);
      addBox(2.2, 0.34, 0.48, 0xf59e0b, 1.72, 0, 0);
      break;
    }
    case 'garden': {
      const pond = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.85, 0.25, 18),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2 })
      );
      pond.position.y = 0.28;
      g.add(pond);
      for (const [tx, tz] of [
        [-0.9, -0.7],
        [0.9, -0.6],
        [-0.7, 0.85],
        [0.85, 0.8],
      ]) {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.12, 0.5, 8),
          new THREE.MeshStandardMaterial({ color: 0x78350f })
        );
        trunk.position.set(tx, 0.4, tz);
        g.add(trunk);
        const foliage = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, 0.85, 8),
          new THREE.MeshStandardMaterial({ color: 0x16a34a })
        );
        foliage.position.set(tx, 1.0, tz);
        foliage.castShadow = true;
        g.add(foliage);
      }
      break;
    }
  }

  // Label floating above building
  const label = createTextSprite(place.name, {
    bg: 'rgba(255,255,255,0.92)',
    border: '#78716C',
    fontSize: 28,
    scale: 0.0095,
  });
  label.position.y = 2.65;
  g.add(label);

  // Tag every child mesh for raycasting
  g.traverse((obj) => {
    obj.userData.placeId = place.id;
  });

  return g;
}

export const CampusCompass3D: React.FC<CampusCompass3DProps> = ({
  centerId,
  targetId,
  pickMode,
  onSelectBuilding,
}) => {
  const onSelectRef = useRef(onSelectBuilding);
  onSelectRef.current = onSelectBuilding;

  const ctxRef = useRef<ThreeSceneContext | null>(null);
  const compassRingRef = useRef<THREE.Group | null>(null);
  const targetRingRef = useRef<THREE.Mesh | null>(null);
  const beamGroupRef = useRef<THREE.Group | null>(null);
  const clickableRootsRef = useRef<THREE.Object3D[]>([]);

  const updateIndicators = (cId: string, tId: string | null, glideCamera: boolean) => {
    const centerPlace = CAMPUS_PLACES.find((p) => p.id === cId) ?? CAMPUS_PLACES[4];
    const [cx, cz] = placeCoords(centerPlace);

    if (compassRingRef.current) {
      compassRingRef.current.position.set(cx, 0.24, cz);
    }

    if (glideCamera && ctxRef.current) {
      ctxRef.current.flyTo([cx * 0.45, 12.2, cz * 0.45 + 13.5], [cx * 0.65, 0.5, cz * 0.65]);
    }

    // Clear previous direction beam
    const beamGroup = beamGroupRef.current;
    if (beamGroup) {
      while (beamGroup.children.length > 0) {
        const ch = beamGroup.children[0];
        beamGroup.remove(ch);
      }
    }

    const targetPlace = CAMPUS_PLACES.find((p) => p.id === tId);
    if (targetRingRef.current) {
      if (targetPlace) {
        const [tx, tz] = placeCoords(targetPlace);
        targetRingRef.current.visible = true;
        targetRingRef.current.position.set(tx, 0.25, tz);

        if (beamGroup) {
          const start = new THREE.Vector3(cx, 1.5, cz);
          const end = new THREE.Vector3(tx, 1.5, tz);
          const mid = start.clone().lerp(end, 0.5);
          mid.y = 3.6;

          const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
          const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.14, 10, false);
          const tubeMat = new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.45,
            roughness: 0.25,
          });
          const tube = new THREE.Mesh(tubeGeo, tubeMat);
          beamGroup.add(tube);

          // Glowing Arrowhead at target end
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry(0.42, 0.95, 14),
            new THREE.MeshStandardMaterial({
              color: 0xf43f5e,
              emissive: 0xf43f5e,
              emissiveIntensity: 0.35,
            })
          );
          const tangent = curve.getTangent(0.95).normalize();
          cone.position.copy(end);
          cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
          beamGroup.add(cone);

          // Floating Direction Badge at apex
          const dir = getDirectionBetween(centerPlace, targetPlace);
          const dirSprite = createTextSprite(`➡️ ${dir}方向`, {
            bg: '#0284C7',
            color: '#FFFFFF',
            border: '#FFFFFF',
            fontSize: 32,
            scale: 0.012,
          });
          dirSprite.position.set(mid.x, mid.y + 0.75, mid.z);
          beamGroup.add(dirSprite);
        }
      } else {
        targetRingRef.current.visible = false;
      }
    }
  };

  useEffect(() => {
    updateIndicators(centerId, targetId, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centerId, targetId]);

  return (
    <ThreeStage
      heightClass="h-[380px] md:h-[440px]"
      background={0xeef6f9}
      initialCamera={{ position: [0, 13.5, 14.5], target: [0, 0.5, 0], fov: 40 }}
      presets={CAMERA_PRESETS}
      overlayTopLeft={
        <div className="px-3 py-1.5 rounded-xl bg-white/90 border border-sky-200 shadow-xs text-xs font-extrabold text-sky-900 backdrop-blur-xs">
          🧭 3D 校园沙盘 · 直接点击建筑{pickMode === 'center' ? '放置罗盘' : '查看方向'}
        </div>
      }
      onSceneReady={(ctx) => {
        ctxRef.current = ctx;
        const { scene } = ctx;

        // Sunny grassy campus island
        const lawn = new THREE.Mesh(
          new THREE.BoxGeometry(15.2, 0.4, 15.2),
          new THREE.MeshStandardMaterial({ color: 0xbbf7d0, roughness: 0.9 })
        );
        lawn.position.y = -0.2;
        lawn.receiveShadow = true;
        scene.add(lawn);

        // Crosswalk stone paths
        const pathMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
        for (const offset of [-4.2, 0, 4.2]) {
          const hPath = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.04, 0.75), pathMat);
          hPath.position.set(0, 0.02, offset);
          hPath.receiveShadow = true;
          scene.add(hPath);

          const vPath = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 13.2), pathMat);
          vPath.position.set(offset, 0.02, 0);
          vPath.receiveShadow = true;
          scene.add(vPath);
        }

        // Giant Cardinal Compass Rim Labels (North = -Z, South = +Z, East = +X, West = -X)
        const cardinals: [string, [number, number, number], string][] = [
          ['北 N ⬆️', [0, 0.9, -8.3], '#DC2626'],
          ['南 S', [0, 0.9, 8.3], '#475569'],
          ['东 E', [8.3, 0.9, 0], '#0284C7'],
          ['西 W', [-8.3, 0.9, 0], '#D97706'],
        ];
        for (const [label, pos, border] of cardinals) {
          const sp = createTextSprite(label, {
            bg: '#FFFFFF',
            color: border,
            border,
            fontSize: 36,
            scale: 0.013,
          });
          sp.position.set(...pos);
          scene.add(sp);
        }

        // Build all 9 clickable campus buildings
        const clickables: THREE.Object3D[] = [];
        for (const place of CAMPUS_PLACES) {
          const b = buildStylizedBuilding(place);
          const [bx, bz] = placeCoords(place);
          b.position.set(bx, 0, bz);
          scene.add(b);
          clickables.push(b);
        }
        clickableRootsRef.current = clickables;

        // Glowing Observer Compass Ring + Cardinal Spikes
        const compassGroup = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.85, 0.14, 12, 36),
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.45,
          })
        );
        ring.rotation.x = Math.PI / 2;
        compassGroup.add(ring);

        // 4 cardinal pointers around observer ring
        const northNeedle = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.75, 8),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.3 })
        );
        northNeedle.position.set(0, 0.1, -2.25);
        northNeedle.rotation.x = -Math.PI / 2;
        compassGroup.add(northNeedle);

        scene.add(compassGroup);
        compassRingRef.current = compassGroup;

        // Target highlight ring
        const tRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.75, 0.12, 12, 36),
          new THREE.MeshStandardMaterial({
            color: 0x0ea5e9,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.5,
          })
        );
        tRing.rotation.x = Math.PI / 2;
        tRing.visible = false;
        scene.add(tRing);
        targetRingRef.current = tRing;

        // Direction Arc Beam Group
        const beamGroup = new THREE.Group();
        scene.add(beamGroup);
        beamGroupRef.current = beamGroup;

        updateIndicators(centerId, targetId, false);

        return {
          onFrame: (_dt, elapsed) => {
            if (compassRingRef.current) {
              compassRingRef.current.position.y = 0.26 + Math.sin(elapsed * 3) * 0.08;
            }
            if (targetRingRef.current && targetRingRef.current.visible) {
              const s = 1 + Math.sin(elapsed * 4) * 0.05;
              targetRingRef.current.scale.set(s, s, 1);
            }
          },
          onClick: (raycaster) => {
            const hits = raycaster.intersectObjects(clickableRootsRef.current, true);
            for (const hit of hits) {
              const pid = hit.object.userData.placeId as string | undefined;
              if (pid) {
                onSelectRef.current(pid);
                break;
              }
            }
          },
        };
      }}
    />
  );
};
