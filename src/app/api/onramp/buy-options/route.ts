import type { OnrampBuyOptionsResponse } from "@coinbase/cdp-react";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  COINBASE_ONRAMP_HOST,
  createCoinbaseOnrampJwt,
  parseCoinbaseError,
  snakeToCamelKeys,
} from "@/lib/onramp-server";

const buyOptionsQuerySchema = z.object({
  country: z.string().trim().min(2).max(2),
  subdivision: z.string().trim().min(1).max(10).optional(),
});

const BUY_OPTIONS_PATH = "/onramp/v1/buy/options";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = buyOptionsQuerySchema.safeParse({
    country: searchParams.get("country") ?? undefined,
    subdivision: searchParams.get("subdivision") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const token = await createCoinbaseOnrampJwt("GET", BUY_OPTIONS_PATH);
    const upstreamParams = new URLSearchParams({
      country: parsed.data.country.toUpperCase(),
    });
    if (parsed.data.subdivision) {
      upstreamParams.set("subdivision", parsed.data.subdivision.toUpperCase());
    }

    const upstreamRes = await fetch(
      `https://${COINBASE_ONRAMP_HOST}${BUY_OPTIONS_PATH}?${upstreamParams.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (!upstreamRes.ok) {
      const message = await parseCoinbaseError(upstreamRes);
      return NextResponse.json(
        { error: message },
        { status: upstreamRes.status },
      );
    }

    const data = await upstreamRes.json();
    const normalized = snakeToCamelKeys<OnrampBuyOptionsResponse>(data);
    return NextResponse.json(normalized);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch buy options";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
