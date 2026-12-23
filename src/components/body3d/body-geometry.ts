import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import type { ZoneId } from "@/lib/types";

/*
 * A smooth, continuous human body built once in the browser.
 *
 * The body is described as a signed distance field: tapered capsules and
 * ellipsoids for each body part, blended with a smooth union so joints flow
 * into each other. Marching cubes turns the field into a mesh. Every part is
 * tagged with the garment zone it belongs to, so any point on the surface can
 * be told which zone it is in (the trunk splits into front Z1 and back Z2).
 * Units are metres, feet at y = 0, front facing +z.
 */

type V = [number, number, number];
type Part = { zone: ZoneId | "T"; d: (x: number, y: number, z: number) => number };

function roundCone(a: V, b: V, r1: number, r2: number) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz;
  return (x: number, y: number, z: number) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const h = Math.min(1, Math.max(0, (px * bax + py * bay + pz * baz) / l2));
    const dx = px - bax * h, dy = py - bay * h, dz = pz - baz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (r1 + (r2 - r1) * h);
  };
}

function ellipsoid(c: V, r: V) {
  return (x: number, y: number, z: number) => {
    const qx = (x - c[0]) / r[0], qy = (y - c[1]) / r[1], qz = (z - c[2]) / r[2];
    const k0 = Math.sqrt(qx * qx + qy * qy + qz * qz);
    const k1 = Math.sqrt((qx / r[0]) ** 2 + (qy / r[1]) ** 2 + (qz / r[2]) ** 2);
    return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
  };
}

function parts(): Part[] {
  const p: Part[] = [
    // Head, jaw and neck
    { zone: "Z5", d: ellipsoid([0, 1.635, 0.005], [0.074, 0.104, 0.09]) },
    { zone: "Z5", d: ellipsoid([0, 1.57, 0.03], [0.058, 0.05, 0.066]) },
    { zone: "Z5", d: ellipsoid([0, 1.62, 0.088], [0.014, 0.024, 0.016]) }, // nose
    { zone: "Z5", d: roundCone([0, 1.44, -0.005], [0, 1.56, 0.0], 0.054, 0.047) },
    // Trunk
    { zone: "T", d: ellipsoid([0, 1.3, -0.005], [0.168, 0.15, 0.1]) },
    { zone: "T", d: ellipsoid([0, 1.1, 0.0], [0.128, 0.15, 0.088]) },
    { zone: "T", d: ellipsoid([0, 0.95, -0.01], [0.142, 0.095, 0.095]) },
    { zone: "T", d: ellipsoid([0.07, 1.33, 0.05], [0.075, 0.05, 0.035]) },
    { zone: "T", d: ellipsoid([-0.07, 1.33, 0.05], [0.075, 0.05, 0.035]) },
    { zone: "T", d: ellipsoid([0.07, 0.9, -0.05], [0.07, 0.08, 0.06]) },
    { zone: "T", d: ellipsoid([-0.07, 0.9, -0.05], [0.07, 0.08, 0.06]) },
  ];
  for (const s of [-1, 1]) {
    // Shoulder slope and deltoid
    p.push({ zone: "T", d: roundCone([0.04 * s, 1.47, -0.01], [0.17 * s, 1.42, -0.01], 0.046, 0.044) });
    p.push({ zone: "Z3", d: ellipsoid([0.198 * s, 1.385, 0], [0.058, 0.072, 0.058]) });
    // Upper arm, forearm, hand
    p.push({ zone: "Z3", d: roundCone([0.205 * s, 1.37, 0], [0.25 * s, 1.11, -0.012], 0.047, 0.037) });
    p.push({ zone: "Z3", d: ellipsoid([0.223 * s, 1.25, 0.012], [0.04, 0.075, 0.042]) });
    p.push({ zone: "Z3", d: roundCone([0.245 * s, 1.11, -0.012], [0.285 * s, 0.86, 0.02], 0.037, 0.025) });
    p.push({ zone: "Z3", d: ellipsoid([0.262 * s, 1.03, 0.0], [0.036, 0.07, 0.036]) });
    p.push({ zone: "Z3", d: ellipsoid([0.3 * s, 0.775, 0.028], [0.02, 0.062, 0.04]) });
    // Thigh, shin, calf, foot
    p.push({ zone: "Z4", d: roundCone([0.092 * s, 0.9, 0], [0.098 * s, 0.5, 0.01], 0.07, 0.048) });
    p.push({ zone: "Z4", d: ellipsoid([0.097 * s, 0.75, 0.012], [0.064, 0.13, 0.068]) });
    p.push({ zone: "Z4", d: roundCone([0.1 * s, 0.5, 0.01], [0.104 * s, 0.08, -0.012], 0.048, 0.03) });
    p.push({ zone: "Z4", d: ellipsoid([0.104 * s, 0.35, -0.028], [0.047, 0.095, 0.05]) });
    p.push({ zone: "Z4", d: roundCone([0.104 * s, 0.045, -0.035], [0.114 * s, 0.024, 0.115], 0.036, 0.024) });
  }
  return p;
}

const PARTS = parts();
const K = 0.028; // smooth-union width

function smin(a: number, b: number) {
  const h = Math.max(K - Math.abs(a - b), 0) / K;
  return Math.min(a, b) - h * h * K * 0.25;
}

function sdf(x: number, y: number, z: number) {
  let d = Infinity;
  for (const part of PARTS) d = smin(d, part.d(x, y, z));
  return d;
}

/** The garment zone a point on (or near) the body belongs to. */
export function zoneAt(x: number, y: number, z: number): ZoneId {
  let best = Infinity, zone: ZoneId | "T" = "T";
  for (const part of PARTS) {
    const d = part.d(x, y, z);
    if (d < best) { best = d; zone = part.zone; }
  }
  return zone === "T" ? (z >= -0.012 ? "Z1" : "Z2") : zone;
}

export const BODY_HEIGHT = 1.75;

/** Builds the body mesh. Takes a few hundred milliseconds, so call it once. */
export function buildBodyGeometry(resolution = 116): THREE.BufferGeometry {
  const H = 0.92, CY = 0.88;
  const mc = new MarchingCubes(resolution, new THREE.MeshBasicMaterial(), false, false, 160000);
  mc.isolation = 0;
  const n = mc.size, delta = 2 / n;
  for (let k = 0; k < n; k++) {
    const z = (k * delta - 1) * H;
    for (let j = 0; j < n; j++) {
      const y = CY + (j * delta - 1) * H;
      for (let i = 0; i < n; i++) {
        const x = (i * delta - 1) * H;
        // Only the box around the body matters; everything else is outside.
        mc.field[i + j * n + k * n * n] = Math.abs(x) > 0.42 || Math.abs(z) > 0.24 || y < -0.02 || y > 1.78 ? -1 : -sdf(x, y, z);
      }
    }
  }
  mc.update();

  const src = mc.geometry;
  const count = src.drawRange.count;
  const index = (src.index!.array as Uint32Array).slice(0, count);
  let maxV = 0;
  for (let i = 0; i < count; i++) if (index[i] > maxV) maxV = index[i];
  const pos = (src.getAttribute("position").array as Float32Array).slice(0, (maxV + 1) * 3);
  const nor = (src.getAttribute("normal").array as Float32Array).slice(0, (maxV + 1) * 3);

  const geo = new THREE.BufferGeometry();
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.scale(H, H, H);
  geo.translate(0, CY, 0);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  src.dispose();
  (mc.material as THREE.Material).dispose();

  // Zone of every vertex, so colours can follow the data later.
  const vCount = pos.length / 3;
  const zones = new Uint8Array(vCount);
  const order: ZoneId[] = ["Z1", "Z2", "Z3", "Z4", "Z5"];
  const p = geo.getAttribute("position");
  for (let v = 0; v < vCount; v++) zones[v] = order.indexOf(zoneAt(p.getX(v), p.getY(v), p.getZ(v)));
  geo.userData.zones = zones;
  geo.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(vCount * 3), 3));
  geo.setAttribute("aLevel", new THREE.BufferAttribute(new Float32Array(vCount), 1));
  geo.setAttribute("aPulse", new THREE.BufferAttribute(new Float32Array(vCount), 1));
  return geo;
}

export const ZONE_ORDER: ZoneId[] = ["Z1", "Z2", "Z3", "Z4", "Z5"];
