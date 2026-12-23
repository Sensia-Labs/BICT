import Link from "next/link";
import type { Zone, ZoneId } from "@/lib/types";
import { toneFill, zoneTone } from "@/lib/status";

type Shape = { kind: "rect"; x: number; y: number; w: number; h: number; r: number } | { kind: "circle"; cx: number; cy: number; r: number };

// Front-view silhouette made of soft shapes; each zone links to its page.
const shapes: Record<ZoneId, Shape[]> = {
  Z5: [{ kind: "circle", cx: 100, cy: 26, r: 18 }],
  Z1: [{ kind: "rect", x: 68, y: 50, w: 64, h: 66, r: 16 }],
  Z2: [{ kind: "rect", x: 70, y: 119, w: 60, h: 40, r: 12 }],
  Z3: [{ kind: "rect", x: 42, y: 54, w: 22, h: 100, r: 11 }, { kind: "rect", x: 136, y: 54, w: 22, h: 100, r: 11 }],
  Z4: [{ kind: "rect", x: 71, y: 163, w: 27, h: 112, r: 13 }, { kind: "rect", x: 102, y: 163, w: 27, h: 112, r: 13 }],
};
const labelAt: Record<ZoneId, [number, number]> = { Z5: [100, 30], Z1: [100, 87], Z2: [100, 143], Z3: [53, 108], Z4: [84.5, 225] };

export function BodyMap({ zones, linked = true, className = "mx-auto h-72 w-auto" }: { zones: Zone[]; linked?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 285" className={className} role="img" aria-label="Body map of the five garment zones">
      {zones.map((z) => {
        const fill = toneFill[zoneTone(z)];
        const body = (
          <g className={linked ? "cursor-pointer transition-opacity hover:opacity-80" : ""}>
            <title>{`${z.id} ${z.name}: ${z.skinTempC !== null ? z.skinTempC.toFixed(1) + " °C" : "no reading"}`}</title>
            {shapes[z.id].map((s, i) =>
              s.kind === "rect"
                ? <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={fill} />
                : <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={fill} />,
            )}
            <text x={labelAt[z.id][0]} y={labelAt[z.id][1]} textAnchor="middle" fill="white" fontSize="11" fontWeight="600" className="pointer-events-none">{z.id}</text>
          </g>
        );
        return linked ? <Link key={z.id} href={`/zones/${z.id}`}>{body}</Link> : <g key={z.id}>{body}</g>;
      })}
    </svg>
  );
}
