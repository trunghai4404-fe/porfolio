"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  createCubeMaterials,
  disposeCubeMaterials,
  FRAMEWORK_BADGES,
  type SceneTheme,
} from "./materials";

interface ModuleSpec {
  target: THREE.Vector3;
  offset: THREE.Vector3;
}

interface GroupedSpecs {
  graphite: ModuleSpec[];
  silver: ModuleSpec[];
  accent: ModuleSpec[];
  offsetsByKey: Record<string, THREE.Vector3>;
}

const INTRO_DURATION_SEC = 0.8;
const MAX_HOVER_RAD = (5 * Math.PI) / 180;
const DRAG_SENSITIVITY = 0.01;

function classifyModule(
  i: number,
  j: number,
  k: number,
): "graphite" | "silver" | "accent" {
  if (
    (i === 1 && j === 1 && k === 1) ||
    (i === -1 && j === 1 && k === 0) ||
    (i === 1 && j === -1 && k === 1)
  ) {
    return "accent";
  }
  return (i + j + k) % 2 === 0 ? "silver" : "graphite";
}

function buildModuleSpecs(): GroupedSpecs {
  const groups: GroupedSpecs = {
    graphite: [],
    silver: [],
    accent: [],
    offsetsByKey: {},
  };
  let index = 0;

  for (let i = -1; i <= 1; i += 1) {
    for (let j = -1; j <= 1; j += 1) {
      for (let k = -1; k <= 1; k += 1) {
        if ((i === 0 && j === 0 && k === 0) || (i === 0 && j === 0 && k === 1)) {
          continue;
        }
        const target = new THREE.Vector3(i, j, k);
        const dir = target.clone().normalize();
        const magnitude = 0.3 + (index % 4) * 0.1;
        const offset = dir.multiplyScalar(magnitude);
        groups[classifyModule(i, j, k)].push({ target, offset });
        groups.offsetsByKey[`${i},${j},${k}`] = offset;
        index += 1;
      }
    }
  }

  return groups;
}

const CUBE_GROUPS = buildModuleSpecs();

function applyGroupMatrices(
  mesh: THREE.InstancedMesh | null,
  specs: readonly ModuleSpec[],
  eased: number,
  dummy: THREE.Object3D,
): void {
  if (!mesh) return;
  for (let idx = 0; idx < specs.length; idx += 1) {
    const spec = specs[idx];
    dummy.position.set(
      spec.target.x + spec.offset.x * (1 - eased),
      spec.target.y + spec.offset.y * (1 - eased),
      spec.target.z + spec.offset.z * (1 - eased),
    );
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

function applyBadgeOffsets(
  badgeRefs: Record<string, THREE.Mesh | null>,
  eased: number,
): void {
  for (const spec of FRAMEWORK_BADGES) {
    const mesh = badgeRefs[spec.id];
    if (!mesh) continue;
    const hostKey = `${spec.host[0]},${spec.host[1]},${spec.host[2]}`;
    const offset = CUBE_GROUPS.offsetsByKey[hostKey];
    const factor = 1 - eased;
    mesh.position.set(
      spec.position[0] + (offset ? offset.x * factor : 0),
      spec.position[1] + (offset ? offset.y * factor : 0),
      spec.position[2] + (offset ? offset.z * factor : 0),
    );
  }
}

interface ArchitectureCubeProps {
  theme: SceneTheme;
  isActive: boolean;
  onFirstFrame: () => void;
}

/**
 * Procedural 3x3x3 Architecture Cube with TH core monogram, framework badges,
 * 800ms intro, and 360-degree mouse drag rotation with demand invalidation.
 */
export function ArchitectureCube({
  theme,
  isActive,
  onFirstFrame,
}: ArchitectureCubeProps) {
  const { gl, invalidate } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const graphiteRef = useRef<THREE.InstancedMesh>(null);
  const silverRef = useRef<THREE.InstancedMesh>(null);
  const accentRef = useRef<THREE.InstancedMesh>(null);
  const badgeRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const dummyRef = useRef(new THREE.Object3D());

  const firstFrameSent = useRef(false);
  const introElapsed = useRef(0);
  const hoverOffsetRef = useRef({ x: 0, y: 0 });
  const dragRotationRef = useRef({ x: 0, y: 0 });
  const dragStateRef = useRef({ active: false, lastX: 0, lastY: 0 });

  const boxGeometry = useMemo(
    () => new RoundedBoxGeometry(0.88, 0.88, 0.88, 2, 0.06),
    [],
  );
  const monogramGeometry = useMemo(() => new THREE.PlaneGeometry(0.68, 0.68), []);
  const badgeGeometry = useMemo(() => new THREE.PlaneGeometry(0.68, 0.68), []);
  const materials = useMemo(() => createCubeMaterials(theme), [theme]);

  useEffect(() => {
    return () => {
      boxGeometry.dispose();
      monogramGeometry.dispose();
      badgeGeometry.dispose();
    };
  }, [badgeGeometry, boxGeometry, monogramGeometry]);

  useEffect(() => {
    return () => {
      disposeCubeMaterials(materials);
    };
  }, [materials]);

  // Repaint on theme/material change under frameloop="demand"
  useEffect(() => {
    invalidate();
  }, [materials, invalidate]);

  // Sync instance matrices using current intro progress (never reset to 0 after intro)
  useEffect(() => {
    const t = Math.min(1, introElapsed.current / INTRO_DURATION_SEC);
    const eased = 1 - Math.pow(1 - t, 3);
    const dummy = dummyRef.current;
    applyGroupMatrices(graphiteRef.current, CUBE_GROUPS.graphite, eased, dummy);
    applyGroupMatrices(silverRef.current, CUBE_GROUPS.silver, eased, dummy);
    applyGroupMatrices(accentRef.current, CUBE_GROUPS.accent, eased, dummy);
    applyBadgeOffsets(badgeRefs.current, eased);
    if (isActive) {
      invalidate();
    }
  }, [invalidate, isActive]);

  useEffect(() => {
    if (!isActive) return;

    const canvasEl = gl.domElement;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      dragStateRef.current = {
        active: true,
        lastX: event.clientX,
        lastY: event.clientY,
      };
      canvasEl.setPointerCapture?.(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      if (dragStateRef.current.active) {
        const dx = event.clientX - dragStateRef.current.lastX;
        const dy = event.clientY - dragStateRef.current.lastY;
        dragStateRef.current.lastX = event.clientX;
        dragStateRef.current.lastY = event.clientY;

        dragRotationRef.current.y += dx * DRAG_SENSITIVITY;
        dragRotationRef.current.x += dy * DRAG_SENSITIVITY;
        invalidate();
        return;
      }

      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      hoverOffsetRef.current.x = THREE.MathUtils.clamp(
        ny * MAX_HOVER_RAD,
        -MAX_HOVER_RAD,
        MAX_HOVER_RAD,
      );
      hoverOffsetRef.current.y = THREE.MathUtils.clamp(
        nx * MAX_HOVER_RAD,
        -MAX_HOVER_RAD,
        MAX_HOVER_RAD,
      );
      invalidate();
    };

    const stopDrag = (event: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      if (canvasEl.hasPointerCapture?.(event.pointerId)) {
        canvasEl.releasePointerCapture(event.pointerId);
      }
    };

    canvasEl.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);

    return () => {
      canvasEl.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
    };
  }, [gl, invalidate, isActive]);

  useFrame((_, delta) => {
    if (!firstFrameSent.current) {
      firstFrameSent.current = true;
      onFirstFrame();
    }

    if (!isActive) return;

    let needsMore = false;

    if (introElapsed.current < INTRO_DURATION_SEC) {
      introElapsed.current = Math.min(
        INTRO_DURATION_SEC,
        introElapsed.current + Math.min(delta, 0.05),
      );
      const t = introElapsed.current / INTRO_DURATION_SEC;
      const eased = 1 - Math.pow(1 - t, 3);
      const dummy = dummyRef.current;

      applyGroupMatrices(graphiteRef.current, CUBE_GROUPS.graphite, eased, dummy);
      applyGroupMatrices(silverRef.current, CUBE_GROUPS.silver, eased, dummy);
      applyGroupMatrices(accentRef.current, CUBE_GROUPS.accent, eased, dummy);
      applyBadgeOffsets(badgeRefs.current, eased);
      needsMore = introElapsed.current < INTRO_DURATION_SEC;
    }

    if (rootRef.current) {
      const targetX = dragRotationRef.current.x + hoverOffsetRef.current.x;
      const targetY = dragRotationRef.current.y + hoverOffsetRef.current.y;
      const rx = rootRef.current.rotation.x;
      const ry = rootRef.current.rotation.y;
      const nextX = THREE.MathUtils.damp(rx, targetX, 8, delta);
      const nextY = THREE.MathUtils.damp(ry, targetY, 8, delta);
      rootRef.current.rotation.set(nextX, nextY, 0);

      if (
        Math.abs(nextX - targetX) > 0.0005 ||
        Math.abs(nextY - targetY) > 0.0005
      ) {
        needsMore = true;
      }
    }

    if (needsMore) {
      invalidate();
    }
  });

  return (
    <group ref={rootRef}>
      <mesh geometry={boxGeometry} material={materials.core} position={[0, 0, 0]} />
      <mesh
        geometry={monogramGeometry}
        material={materials.monogram}
        position={[0, 0, 0.46]}
      />
      {FRAMEWORK_BADGES.map((badge) => (
        <mesh
          key={badge.id}
          ref={(el) => {
            badgeRefs.current[badge.id] = el;
          }}
          geometry={badgeGeometry}
          material={materials.badges[badge.id]}
          position={badge.position}
          rotation={badge.rotation}
        />
      ))}
      <instancedMesh
        ref={graphiteRef}
        args={[boxGeometry, undefined, CUBE_GROUPS.graphite.length]}
        material={materials.graphite}
      />
      <instancedMesh
        ref={silverRef}
        args={[boxGeometry, undefined, CUBE_GROUPS.silver.length]}
        material={materials.silver}
      />
      <instancedMesh
        ref={accentRef}
        args={[boxGeometry, undefined, CUBE_GROUPS.accent.length]}
        material={materials.accent}
      />
    </group>
  );
}
