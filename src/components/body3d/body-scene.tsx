"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { BODY_HEIGHT, buildBodyGeometry, ZONE_ORDER, zoneAt } from "./body-geometry";
import * as THREE from "three";
import type { Zone, ZoneId } from "@/lib/types";
import { toneFill, zoneTone } from "@/lib/status";

/*
 * Holographic body scan in the spirit of a HUD: one continuous 3D body drawn
 * as an x-ray, each garment zone tinted by its skin temperature. A scan band
 * sweeps the body and rings turn under the feet. The trunk is split into a
 * front (Z1) and a back (Z2).
 */

const Y_OFFSET = -0.85;

const VERT = /* glsl */ `
  attribute vec3 aColor; attribute float aLevel; attribute float aPulse;
  varying vec3 vN; varying vec3 vView; varying vec3 vColor; varying float vLevel; varying float vPulse; varying float vY;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - wp.xyz);
    vColor = aColor; vLevel = aLevel; vPulse = aPulse; vY = position.y;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;

// X-ray hologram: bright rims, faint fill, fine contour lines, a scan band, and a pulse on out-of-range zones.
const FRAG = /* glsl */ `
  uniform float uTime; uniform float uScan;
  varying vec3 vN; varying vec3 vView; varying vec3 vColor; varying float vLevel; varying float vPulse; varying float vY;
  void main() {
    float f = 1.0 - abs(dot(normalize(vN), normalize(vView)));
    float rim = pow(f, 2.2);
    float lines = smoothstep(0.9, 1.0, abs(sin(vY * 150.0))) * 0.18;
    float scan = exp(-pow((vY - uScan) * 16.0, 2.0));
    float pulse = vPulse * (0.5 + 0.5 * sin(uTime * 4.0));
    vec3 col = mix(vec3(0.36, 0.74, 1.0), vColor, 0.72);
    float a = (0.1 + rim * 1.45 + lines) * vLevel + scan * 0.45 + pulse * 0.4 * (0.3 + rim);
    gl_FragColor = vec4(col * a, clamp(a, 0.0, 1.0));
  }`;

function Body({ zones, active, onHover, onSelect }: { zones: Zone[]; active: ZoneId | null; onHover: (id: ZoneId | null) => void; onSelect?: (id: ZoneId) => void }) {
  const geo = useMemo(() => buildBodyGeometry(), []);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, uniforms: { uTime: { value: 0 }, uScan: { value: 0 } },
        // Pure additive light, alpha included, so the body glows over the panel instead of covering it.
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
  }), []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  // Recolour the vertices whenever readings or the highlighted zone change.
  useEffect(() => {
    const vz = geo.userData.zones as Uint8Array;
    const col = geo.getAttribute("aColor") as THREE.BufferAttribute;
    const lvl = geo.getAttribute("aLevel") as THREE.BufferAttribute;
    const pul = geo.getAttribute("aPulse") as THREE.BufferAttribute;
    const look = ZONE_ORDER.map((id) => {
      const z = zones.find((q) => q.id === id);
      const tone = z ? zoneTone(z) : null;
      const on = active === id, dim = active !== null && !on;
      return { c: new THREE.Color(tone ? toneFill[tone] : "#5fc4ff"), level: on ? 1.8 : dim ? 0.28 : 1, pulse: !dim && (tone === "cold" || tone === "hot") ? 1 : 0 };
    });
    for (let v = 0; v < vz.length; v++) {
      const L = look[vz[v]];
      col.setXYZ(v, L.c.r, L.c.g, L.c.b); lvl.setX(v, L.level); pul.setX(v, L.pulse);
    }
    col.needsUpdate = lvl.needsUpdate = pul.needsUpdate = true;
  }, [geo, zones, active]);

  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = mesh.current?.material as THREE.ShaderMaterial | undefined;
    if (!m) return;
    const t = clock.getElapsedTime();
    m.uniforms.uTime.value = t;
    m.uniforms.uScan.value = ((Math.sin(t * 0.6) + 1) / 2) * BODY_HEIGHT;
  });

  const last = useRef<ZoneId | null>(null);
  const zoneOf = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    const p = e.object.worldToLocal(e.point.clone());
    return zoneAt(p.x, p.y, p.z);
  };
  return (
    <group position={[0, Y_OFFSET, 0]}>
      <mesh ref={mesh} geometry={geo} material={mat}
        onPointerMove={(e) => { e.stopPropagation(); const id = zoneOf(e); if (id !== last.current) { last.current = id; onHover(id); } document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { last.current = null; onHover(null); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); onSelect?.(zoneOf(e)); }} />
    </group>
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
  Z5: [0.07, 1.68 + Y_OFFSET, 0], Z1: [0, 1.2 + Y_OFFSET, 0.1], Z2: [0, 1.2 + Y_OFFSET, -0.1],
  Z3: [-0.275, 0.93 + Y_OFFSET, 0.01], Z4: [0.1, 0.42 + Y_OFFSET, 0.04],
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
      // The arm label follows the arm to whichever side it is on as the body turns.
      const left = id === "Z3" ? x < size.width / 2 : SIDE[id] === "left";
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

export default function BodyScene({ zones, active, onHover, onSelect, autoRotate = true, callouts = true }: {
  zones: Zone[]; active: ZoneId | null; onHover: (id: ZoneId | null) => void; onSelect?: (id: ZoneId) => void; autoRotate?: boolean; callouts?: boolean;
}) {
  const els = useRef<Partial<Record<ZoneId, CalloutEls>>>({});
  const slot = (id: ZoneId): CalloutEls => (els.current[id] ??= { dot: null, line: null, tag: null });

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Canvas camera={{ position: [0, 0.05, 3.4], fov: 34 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Body zones={zones} active={active} onHover={onHover} onSelect={onSelect} />
        <BaseRings />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate={autoRotate && active === null} autoRotateSpeed={0.9}
          minPolarAngle={Math.PI / 2.6} maxPolarAngle={Math.PI / 1.9} />
        {callouts && <CalloutTracker getEl={slot} />}
      </Canvas>

      {callouts && <div className="pointer-events-none absolute inset-0">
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
      </div>}
    </div>
  );
}
