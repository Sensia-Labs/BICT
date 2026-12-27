import { requireApiUser } from "@/lib/auth";
import { getLive } from "@/lib/queries";

export async function GET() {
  const { res } = await requireApiUser();
  if (res) return res;
  return Response.json(await getLive());
}
