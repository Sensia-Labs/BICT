import { getHistory } from "@/lib/queries";

export async function GET(req: Request) {
  const m = Number(new URL(req.url).searchParams.get("minutes") ?? 15);
  const minutes = Number.isFinite(m) ? Math.min(Math.max(m, 1), 1440) : 15;
  return Response.json(await getHistory(minutes));
}
