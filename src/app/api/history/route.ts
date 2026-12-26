import { requireApiUser } from "@/lib/auth";
import { getHistoryReport } from "@/lib/queries";

export async function GET(req: Request) {
  const { res } = await requireApiUser();
  if (res) return res;
  const m = Number(new URL(req.url).searchParams.get("minutes") ?? 60);
  const minutes = Number.isFinite(m) ? Math.min(Math.max(m, 1), 1440) : 60;
  return Response.json(await getHistoryReport(minutes));
}
