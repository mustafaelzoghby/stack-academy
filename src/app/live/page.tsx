import React from "react";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";
import LiveClassroomClient from "@/components/LiveClassroomClient";

export const dynamic = "force-dynamic";

export default async function LivePage() {
  await ensureSeeded();

  const sessions = await prisma.liveSession.findMany({
    include: {
      teacher: { select: { id: true, name: true, specialty: true } },
      course: { select: { slug: true, title: true } },
    },
    orderBy: [{ status: "asc" }, { scheduledAt: "asc" }],
  });

  return <LiveClassroomClient sessions={sessions} />;
}
