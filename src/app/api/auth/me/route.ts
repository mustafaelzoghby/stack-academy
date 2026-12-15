import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user });
}
