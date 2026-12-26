import { config } from "dotenv";
config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

async function main() {
  const { db, schema } = await import("../src/db");
  const hash = await bcrypt.hash("bict1234", 12);
  await db.insert(schema.users)
    .values({ email: "staff@bict.local", name: "Demo Staff", passwordHash: hash })
    .onConflictDoNothing();
  await db.insert(schema.settings).values({ id: 1 }).onConflictDoNothing();
  const [{ n }] = await db.execute<{ n: number }>(sql`select count(*)::int as n from users`);
  console.log(`Seeded. Users: ${n}. Demo login: staff@bict.local / bict1234`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
