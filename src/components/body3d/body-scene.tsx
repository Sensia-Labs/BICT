"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Zone, ZoneId } from "@/lib/types";
import { toneFill, zoneTone } from "@/lib/status";

/*
 * Holographic body scan in the spirit of a HUD: each garment zone is drawn as a
 * glowing translucent shell with a wireframe over it, coloured by its skin
 * temperature. A scan band sweeps the body and rings turn under the feet.
 * The torso is split into a front half (Z1) and a back half (Z2).
 */

const Y_OFFSET = -0.85;

const TORSO_PROFILE = [
  [0.001, 0.86], [0.15, 0.87], [0.175, 0.93], [0.165, 1.0], [0.14, 1.07], [0.15, 1.16],
  [0.175, 1.26], [0.19, 1.36], [0.17, 1.42], [0.06, 1.47], [0.001, 1.475],
].map(([r, y]) => new THREE.Vector2(r, y));

type Piece = { zone: ZoneId; geo: THREE.BufferGeometry; pos?: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number] };

function torsoHalf(front: boolean) {
  const g = new THREE.LatheGeometry(TORSO_PROFILE, 28, front ? -Math.PI / 2 : Math.PI / 2, Math.PI);
  g.scale(1, 1, 0.62);
  return g;
}

/** All body pieces, built once. Low segment counts keep the wireframe readable. */
function usePieces(): Piece[] {
  return useMemo(() => {
    const cap = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 4, 12);
    const p: Piece[] = [
      { zone: "Z5", geo: new THREE.SphereGeometry(0.105, 18, 14), pos: [0, 1.62, 0] },
      { zone: "Z5", geo: new THREE.CylinderGeometry(0.045, 0.055, 0.08, 12), pos: [0, 1.5, 0] },
      { zone: "Z1", geo: torsoHalf(true) },
      { zone: "Z2", geo: torsoHalf(false) },
    ];
    for (const s of [-1, 1]) {
      p.push({ zone: "Z3", geo: cap(0.048, 0.24), pos: [0.24 * s, 1.22, 0], rot: [0, 0, 0.18 * s] });
      p.push({ zone: "Z3", geo: cap(0.04, 0.22), pos: [0.29 * s, 0.94, 0.02], rot: [0.1, 0, 0.08 * s] });
      p.push({ zone: "Z3", geo: new THREE.SphereGeometry(0.042, 10, 8), pos: [0.31 * s, 0.77, 0.04] });
      p.push({ zone: "Z4", geo: cap(0.07, 0.3), pos: [0.09 * s, 0.66, 0], rot: [0, 0, -0.03 * s] });
      p.push({ zone: "Z4", geo: cap(0.052, 0.3), pos: [0.1 * s, 0.28, 0] });
      p.push({ zone: "Z4", geo: new THREE.SphereGeometry(0.05, 10, 8), pos: [0.1 * s, 0.04, 0.05], scale: [1, 0.6, 1.8] });
    }
    return p;
  }, []);
}

/** Two materials per zone: a soft additive shell and a brighter wireframe. */
function useHoloMaterials(zones: Zone[], active: ZoneId | null) {
  return useMemo(() => {
    const out = {} as Record<ZoneId, { shell: THREE.MeshBasicMaterial; wire: THREE.MeshBasicMaterial }>;
    for (const z of zones) {
      const c = new THREE.Color(toneFill[zoneTone(z)]);
      const on = active === z.id, dim = active !== null && !on;
      out[z.id] = {
        shell: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: on ? 0.42 : dim ? 0.05 : 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
        wire: new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: on ? 0.95 : dim ? 0.12 : 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
      };
    }
    return out;
  }, [zones, active]);
}

function Body({ zones, active, onHover, onSelect }: { zones: Zone[]; active: ZoneId | null; onHover: (id: ZoneId | null) => void; onSelect?: (id: ZoneId) => void }) {
  const pieces = usePieces();
  const mats = useHoloMaterials(zones, active);
  const ev = (id: ZoneId) => ({
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover(id); document.body.style.cursor = "pointer"; },
    onPointerOut: () => { onHover(null); document.body.style.cursor = ""; },
    onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect?.(id); },
  });
  return (
    <group position={[0, Y_OFFSET, 0]}>
      {pieces.map((p, i) => mats[p.zone] && (
        <group key={i} position={p.pos} rotation={p.rot} scale={p.scale}>
          <mesh geometry={p.geo} material={mats[p.zone].shell} {...ev(p.zone)} />
          <mesh geometry={p.geo} material={mats[p.zone].wire} raycast={() => null} />
        </group>
      ))}
    </group>
  );
}

/** Horizontal scan band sweeping from the feet to the head and back. */
function ScanLine() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = (Math.sin(clock.getElapsedTime() * 0.7) + 1) / 2;
    ref.current.position.y = Y_OFFSET + 0.02 + t * 1.72;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.42, 48]} />
      <meshBasicMaterial color="#7fd8ff" transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Concentric rings under the feet, slowly turning in opposite directions. */
function BaseRings() {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (a.current) a.current.rotation.z += dt * 0.35;
    if (b.current) b.current.rotation.z -= dt * 0.22;
  });
  const mat = (o: number) => <meshBasicMaterial color="#5fc4ff" transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />;
  return (
    <group position={[0, Y_OFFSET - 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh><ringGeometry args={[0.36, 0.37, 96]} />{mat(0.7)}</mesh>
      <group ref={a}><mesh><ringGeometry args={[0.44, 0.455, 96, 1, 0, Math.PI * 1.4]} />{mat(0.55)}</mesh></group>
      <group ref={b}>
        <mesh><ringGeometry args={[0.52, 0.525, 96, 1, 0, Math.PI * 0.6]} />{mat(0.45)}</mesh>
        <mesh><ringGeometry args={[0.52, 0.525, 96, 1, Math.PI, Math.PI * 0.6]} />{mat(0.45)}</mesh>
      </group>
      <mesh><circleGeometry args={[0.35, 64]} />{mat(0.05)}</mesh>
    </group>
  );
}

// Label anchors in world space (body offset applied), and the side of the screen each callout goes to.
const ANCHORS: Record<ZoneId, [number, number, number]> = {
  Z5: [0.1, 1.68 + Y_OFFSET, 0], Z1: [0, 1.2 + Y_OFFSET, 0.13], Z2: [0, 1.2 + Y_OFFSET, -0.13],
  Z3: [-0.3, 1.0 + Y_OFFSET, 0], Z4: [0.1, 0.45 + Y_OFFSET, 0],
};
const SIDE: Record<ZoneId, "left" | "right"> = { Z5: "right", Z1: "right", Z2: "left", Z3: "left", Z4: "right" };

type CalloutEls = { dot: HTMLElement | null; line: HTMLElement | null; tag: HTMLElement | null };

/** Every frame: project each anchor, then place its dot, leader line and tag. Hides Z1/Z2 when they face away. */
function CalloutTracker({ getEl }: { getEl: (id: ZoneId) => CalloutEls }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const id of Object.keys(ANCHORS) as ZoneId[]) {
      const { dot, line, tag } = getEl(id);
      if (!dot || !line || !tag) continue;
      v.set(...ANCHORS[id]);
      toCam.copy(camera.position).sub(v).normalize();
      const facing = id === "Z1" ? toCam.z > -0.15 : id === "Z2" ? toCam.z < 0.15 : true;
      v.project(camera);
      const x = ((v.x + 1) / 2) * size.width, y = ((1 - v.y) / 2) * size.height;
      const left = SIDE[id] === "left";
      const tx = left ? Math.min(x - 30, size.width * 0.5 - 90) : Math.max(x + 30, size.width * 0.5 + 90);
      dot.style.transform = `translate(${x - 4}px, ${y - 4}px)`;
      line.style.transform = `translate(${Math.min(x, tx)}px, ${y}px)`;
      line.style.width = `${Math.abs(tx - x)}px`;
      // Keep the tag fully inside the panel.
      const tagX = Math.min(Math.max(left ? tx - tag.offsetWidth : tx, 6), size.width - tag.offsetWidth - 6);
      tag.style.transform = `translate(${tagX}px, ${y - tag.offsetHeight / 2}px)`;
      const o = facing ? "1" : "0";
      dot.style.opacity = o; line.style.opacity = o; tag.style.opacity = o;
    }
  });
  return null;
}

export default function BodyScene({ zones, active, onHover, onSelect, autoRotate = true }: {
  zones: Zone[]; active: ZoneId | null; onHover: (id: ZoneId | null) => void; onSelect?: (id: ZoneId) => void; autoRotate?: boolean;
}) {
  const els = useRef<Partial<Record<ZoneId, CalloutEls>>>({});
  const slot = (id: ZoneId): CalloutEls => (els.current[id] ??= { dot: null, line: null, tag: null });

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Canvas camera={{ position: [0, 0.05, 3.4], fov: 34 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Body zones={zones} active={active} onHover={onHover} onSelect={onSelect} />
        <ScanLine />
        <BaseRings />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate={autoRotate && active === null} autoRotateSpeed={0.9}
          minPolarAngle={Math.PI / 2.6} maxPolarAngle={Math.PI / 1.9} />
        <CalloutTracker getEl={slot} />
      </Canvas>

      <div className="pointer-events-none absolute inset-0">
        {zones.map((z) => {
          const c = toneFill[zoneTone(z)];
          return (
            <div key={z.id}>
              <span ref={(el) => { slot(z.id).dot = el; }} className="absolute left-0 top-0 h-2 w-2 rounded-full transition-opacity duration-300"
                style={{ background: c, boxShadow: `0 0 10px ${c}`, opacity: 0 }} />
              <span ref={(el) => { slot(z.id).line = el; }} className="absolute left-0 top-0 h-px transition-opacity duration-300"
                style={{ background: "rgba(127,216,255,.55)", opacity: 0 }} />
              <button ref={(el) => { slot(z.id).tag = el; }} type="button"
                onMouseEnter={() => onHover(z.id)} onMouseLeave={() => onHover(null)} onClick={() => onSelect?.(z.id)}
                className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap border-l-2 px-2.5 py-1 text-left backdrop-blur-sm transition-[opacity,background-color] duration-300 ${active === z.id ? "bg-[#7fd8ff]/20" : "bg-[#06122b]/70"}`}
                style={{ borderColor: c, opacity: 0 }}>
                <span className="block text-[10px] leading-tight text-[#9fdcff]/75">{z.id} {z.name}</span>
                <span className="block text-sm font-semibold leading-tight text-white tabular-nums">{z.skinTempC !== null ? `${z.skinTempC.toFixed(1)} °C` : "No reading"}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
