import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { err, ok } from "@/lib/api";
import { ipFromHeaders, rateLimit } from "@/lib/rateLimit";
import {
  getDelegations,
  getTopicById,
  revokeDelegation,
  setDelegation,
} from "@/lib/topicsStore";
import { validateDelegation, validateRevokeDelegation } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const delegator = searchParams.get("delegator") ?? undefined;
  const delegatee = searchParams.get("delegatee") ?? undefined;
  const topicIdParam = searchParams.get("topicId");
  const topicId = topicIdParam !== null ? topicIdParam : undefined;

  const list = getDelegations({ delegator, delegatee, topicId });
  return NextResponse.json(ok(list));
}

export async function POST(request: Request) {
  try {
    const rl = rateLimit(
      `${ipFromHeaders(request.headers)}:delegation:set`,
      30,
      60_000,
    );
    if (!rl.allowed) {
      return NextResponse.json(err("RATE_LIMITED", "Too many requests"), {
        status: 429,
      });
    }

    const body = await request.json();
    const v = validateDelegation(body);
    if (!v.ok) {
      return NextResponse.json(err("BAD_REQUEST", v.message, v.details), {
        status: 400,
      });
    }

    if (v.data.topicId && !getTopicById(v.data.topicId)) {
      return NextResponse.json(err("NOT_FOUND", "Proposal not found"), {
        status: 404,
      });
    }

    const record = setDelegation(
      v.data.delegator,
      v.data.delegatee,
      v.data.topicId,
    );

    if (v.data.topicId) {
      revalidatePath(`/proposals/${v.data.topicId}`, "page");
    }
    revalidatePath("/leaderboard", "page");
    revalidatePath("/activity", "page");

    return NextResponse.json(ok(record), { status: 201 });
  } catch {
    return NextResponse.json(err("INTERNAL", "Failed to save delegation"), {
      status: 500,
    });
  }
}

export async function DELETE(request: Request) {
  try {
    const rl = rateLimit(
      `${ipFromHeaders(request.headers)}:delegation:revoke`,
      30,
      60_000,
    );
    if (!rl.allowed) {
      return NextResponse.json(err("RATE_LIMITED", "Too many requests"), {
        status: 429,
      });
    }

    const body = await request.json();
    const v = validateRevokeDelegation(body);
    if (!v.ok) {
      return NextResponse.json(err("BAD_REQUEST", v.message, v.details), {
        status: 400,
      });
    }

    const removed = revokeDelegation(v.data.delegator, v.data.topicId);
    if (!removed) {
      return NextResponse.json(err("NOT_FOUND", "Delegation not found"), {
        status: 404,
      });
    }

    if (v.data.topicId) {
      revalidatePath(`/proposals/${v.data.topicId}`, "page");
    }
    revalidatePath("/leaderboard", "page");
    revalidatePath("/activity", "page");

    return NextResponse.json(ok({ revoked: true }));
  } catch {
    return NextResponse.json(err("INTERNAL", "Failed to revoke delegation"), {
      status: 500,
    });
  }
}
