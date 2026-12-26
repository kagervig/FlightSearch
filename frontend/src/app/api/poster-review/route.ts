/** PUT /api/poster-review — saves one poster decision, or removes it when the decision is null. Local only. */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DECISIONS_FILE, IS_REVIEW_AVAILABLE, saveDecision } from "@/lib/posterDecisions";

const REQUEST = z.object({
  scene: z.string().regex(/^[A-Za-z-]+$/),
  decision: z.object({ status: z.enum(["approved", "redesign"]), note: z.string() }).nullable(),
});

export async function PUT(req: NextRequest) {
  if (!IS_REVIEW_AVAILABLE) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const request = REQUEST.safeParse(await req.json());
  if (!request.success) return NextResponse.json({ message: "Invalid poster decision" }, { status: 400 });

  saveDecision(DECISIONS_FILE, request.data.scene, request.data.decision);
  return NextResponse.json({ saved: true });
}
