import { requireApiUser } from "@/lib/auth";
import { getHistoryCsv } from "@/lib/queries";

export async function GET(req: Request) {
  const { res } = await requireApiUser();
  if (res) return res;
  const m = Number(new URL(req.url).searchParams.get("minutes") ?? 60);
  const minutes = Number.isFinite(m) ? Math.min(Math.max(m, 1), 1440) : 60;
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
  return new Response(await getHistoryCsv(minutes), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bict-readings-${stamp}.csv"`,
    },
  });
}
