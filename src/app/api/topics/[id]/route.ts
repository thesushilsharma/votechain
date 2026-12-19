import { NextResponse } from "next/server";

import { err, ok } from "@/lib/api";
import { getTopicById } from "@/lib/topicsStore";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const topic = getTopicById(id);
  if (!topic) {
    return NextResponse.json(err("NOT_FOUND", "Proposal not found"), {
      status: 404,
    });
  }
  return NextResponse.json(ok(topic));
}
